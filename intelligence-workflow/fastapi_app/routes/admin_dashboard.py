from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Request,
    Response,
    UploadFile,
    File,
)
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from datetime import datetime, timedelta
from typing import Optional, List
from pydantic import BaseModel, Field
from jose import jwt, JWTError
from passlib.context import CryptContext
import os
from dotenv import load_dotenv
from pathlib import Path
import shutil
import uuid
import pyotp
import qrcode
from io import BytesIO
import base64
import secrets
import string

from fastapi_app.core.database import get_db
from fastapi_app.models.user import User
from fastapi_app.models.ticket import Ticket
from fastapi_app.models.admin_notification import AdminNotification
from fastapi_app.models.login_history import LoginHistory
from fastapi_app.models.role_master import RoleMaster
from fastapi_app.routes.auth import get_current_user, send_email, hash_password

router = APIRouter(
    prefix="/admin",
    tags=["Admin Authentication & Dashboard"]
)

# Load environment variables
BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

# Create upload directory
PROFILE_DIR = BASE_DIR / "profilepic_uploads"
PROFILE_DIR.mkdir(parents=True, exist_ok=True)

# Admin configuration
ADMIN_SECRET_KEY = os.getenv("ADMIN_SECRET_KEY", "admin_super_secret_key_change_this_in_production")
ADMIN_ALGORITHM = "HS256"
ADMIN_ACCESS_TOKEN_EXPIRE_MINUTES = 60
ADMIN_REFRESH_TOKEN_EXPIRE_DAYS = 7

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# ==================== SCHEMAS ====================
class AdminLoginRequest(BaseModel):
    email: str
    password: str

class AdminTokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: dict

class AdminRefreshTokenRequest(BaseModel):
    refresh_token: str

class AdminUpdateProfileRequest(BaseModel):
    full_name: str
    email: str

class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str
    confirm_password: str

class TwoFactorSetupResponse(BaseModel):
    secret: str
    qr_code: str
    backup_codes: List[str]

class TwoFactorVerifyRequest(BaseModel):
    code: str

class TwoFactorEnableRequest(BaseModel):
    code: str

class UserRoleUpdate(BaseModel):
    role: str

# ==================== HELPER FUNCTIONS ====================
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def hash_password_local(password: str):
    return pwd_context.hash(password)

def create_admin_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ADMIN_ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire, "type": "admin_access"})
    return jwt.encode(to_encode, ADMIN_SECRET_KEY, algorithm=ADMIN_ALGORITHM)

def create_admin_refresh_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(days=ADMIN_REFRESH_TOKEN_EXPIRE_DAYS)
    to_encode.update({"exp": expire, "type": "admin_refresh"})
    return jwt.encode(to_encode, ADMIN_SECRET_KEY, algorithm=ADMIN_ALGORITHM)

def get_client_info(request: Request):
    """Extract client information from request"""
    ip_address = request.headers.get("x-forwarded-for")
    if not ip_address:
        ip_address = request.client.host if request.client else "unknown"
    
    user_agent = request.headers.get("user-agent", "")
    
    device_type = "Desktop"
    if "Mobile" in user_agent or "Android" in user_agent or "iPhone" in user_agent:
        device_type = "Mobile"
    elif "Tablet" in user_agent or "iPad" in user_agent:
        device_type = "Tablet"
    
    browser = "Unknown"
    if "Chrome" in user_agent:
        browser = "Chrome"
    elif "Firefox" in user_agent:
        browser = "Firefox"
    elif "Safari" in user_agent:
        browser = "Safari"
    elif "Edge" in user_agent:
        browser = "Edge"
    
    os_name = "Unknown"
    if "Windows" in user_agent:
        os_name = "Windows"
    elif "Mac" in user_agent:
        os_name = "macOS"
    elif "Linux" in user_agent:
        os_name = "Linux"
    elif "Android" in user_agent:
        os_name = "Android"
    elif "iOS" in user_agent or "iPhone" in user_agent:
        os_name = "iOS"
    
    return {
        "ip_address": ip_address,
        "device_type": device_type,
        "browser": browser,
        "operating_system": os_name,
    }

def get_current_admin(request: Request, db: Session = Depends(get_db)):
    """Get current admin user from token"""
    print("=" * 50)
    print("🔍 AUTH CHECK:")

    token = None
    auth_header = request.headers.get("Authorization")
    if auth_header and auth_header.startswith("Bearer "):
        token = auth_header.split(" ")[1]
        print("✅ Token found in Authorization header")

    if not token:
        token = request.cookies.get("iwf_admin_access_token")
        if token:
            print("✅ Token found in cookie")

    print("TOKEN:", token[:50] + "..." if token else "None")

    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    try:
        payload = jwt.decode(token, ADMIN_SECRET_KEY, algorithms=[ADMIN_ALGORITHM])
        email = payload.get("sub")
        token_type = payload.get("type")
        
        print(f"📧 Email from token: {email}")
        print(f"🔑 Token type: {token_type}")
        
        if email is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        if token_type != "admin_access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        
        user = db.query(User).filter(User.email == email).first()
        
        if not user:
            print(f"❌ User not found: {email}")
            raise HTTPException(status_code=404, detail="User not found")
        
        print(f"👤 User found: {user.email}, Role: {user.role}")
        
        admin_roles = ["admin", "super_admin", "superadmin"]
        if user.role not in admin_roles:
            print(f"❌ User role '{user.role}' not in admin roles: {admin_roles}")
            raise HTTPException(status_code=403, detail="Admin access required")
        
        print(f"✅ User authenticated: {user.email}")
        return user
    except JWTError as e:
        print(f"❌ Token decode error: {str(e)}")
        raise HTTPException(status_code=401, detail="Invalid token")

def get_user_login_url():
    return "http://localhost:5174/login"

# ==================== ADMIN AUTH ENDPOINTS ====================
@router.post("/auth/login", response_model=AdminTokenResponse)
def admin_login(
    data: AdminLoginRequest,
    request: Request,
    response: Response,
    db: Session = Depends(get_db)
):
    """Admin login endpoint"""
    
    user = db.query(User).filter(User.email == data.email).first()
    
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if user.role not in ["admin", "super_admin", "superadmin"]:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    if not user.password:
        raise HTTPException(status_code=401, detail="Password not set")
    
    if not verify_password(data.password, user.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    user.last_login_at = datetime.utcnow()
    user.is_online = True
    db.commit()
    
    # Record login history
    try:
        client_info = get_client_info(request)
        login_record = LoginHistory(
            user_id=user.id,
            login_time=datetime.now(),
            ip_address=client_info["ip_address"],
            device_type=client_info["device_type"],
            browser=client_info["browser"],
            operating_system=client_info["operating_system"],
            login_status="success",
        )
        db.add(login_record)
        db.commit()
    except Exception as e:
        print(f"Failed to record admin login history: {str(e)}")
    
    access_token = create_admin_access_token({"sub": user.email, "role": user.role})
    refresh_token = create_admin_refresh_token({"sub": user.email, "role": user.role})
    
    response.set_cookie(
        key="iwf_admin_access_token",
        value=access_token,
        httponly=True,
        secure=False,
        samesite="lax",
        max_age=ADMIN_ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        path="/"
    )
    
    response.set_cookie(
        key="iwf_admin_refresh_token",
        value=refresh_token,
        httponly=True,
        secure=False,
        samesite="lax",
        max_age=ADMIN_REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60,
        path="/"
    )
    
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "role": user.role,
            "department": user.department
        }
    }


@router.post("/auth/refresh-token")
def admin_refresh_token(
    request: Request,
    response: Response,
    db: Session = Depends(get_db)
):
    """Refresh admin access token"""
    
    refresh_token = request.cookies.get("iwf_admin_refresh_token")
    
    if not refresh_token:
        try:
            body = request.json()
            refresh_token = body.get("refresh_token")
        except:
            pass
    
    if not refresh_token:
        raise HTTPException(status_code=401, detail="No refresh token provided")
    
    try:
        payload = jwt.decode(refresh_token, ADMIN_SECRET_KEY, algorithms=[ADMIN_ALGORITHM])
        email = payload.get("sub")
        token_type = payload.get("type")
        
        if email is None:
            raise HTTPException(status_code=401, detail="Invalid refresh token")
        
        if token_type != "admin_refresh":
            raise HTTPException(status_code=401, detail="Invalid token type")
        
        user = db.query(User).filter(User.email == email).first()
        
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        
        if user.role not in ["admin", "super_admin", "superadmin"]:
            raise HTTPException(status_code=403, detail="Admin access required")
        
        new_access_token = create_admin_access_token({"sub": user.email, "role": user.role})
        
        response.set_cookie(
            key="iwf_admin_access_token",
            value=new_access_token,
            httponly=True,
            secure=False,
            samesite="lax",
            max_age=ADMIN_ACCESS_TOKEN_EXPIRE_MINUTES * 60,
            path="/"
        )
        
        return {
            "access_token": new_access_token,
            "token_type": "bearer"
        }
        
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid refresh token")


@router.post("/auth/logout")
def admin_logout(
    response: Response,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """Admin logout"""
    
    current_admin.is_online = False
    db.commit()
    
    response.delete_cookie("iwf_admin_access_token", path="/")
    response.delete_cookie("iwf_admin_refresh_token", path="/")
    
    return {"message": "Admin logged out successfully"}


@router.get("/auth/me")
def get_admin_profile(
    current_admin: User = Depends(get_current_admin),
    request: Request = None,
):
    """Get current admin profile"""
    
    base_url = f"{request.url.scheme}://{request.url.netloc}" if request else "http://localhost:8000"
    
    return {
        "id": current_admin.id,
        "full_name": current_admin.full_name,
        "email": current_admin.email,
        "role": current_admin.role,
        "department": current_admin.department,
        "profile_picture": current_admin.profile_picture,
        "profile_picture_url": f"{base_url}/profilepic_uploads/{current_admin.profile_picture}" if current_admin.profile_picture else None,
        "last_login_at": current_admin.last_login_at,
        "two_factor_enabled": getattr(current_admin, 'two_factor_enabled', False),
    }


@router.put("/auth/profile")
def update_admin_profile(
    data: AdminUpdateProfileRequest,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """Update admin profile"""
    
    existing_user = db.query(User).filter(
        User.email == data.email,
        User.id != current_admin.id
    ).first()
    
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already in use")
    
    current_admin.full_name = data.full_name
    current_admin.email = data.email
    db.commit()
    db.refresh(current_admin)
    
    return {
        "message": "Profile updated successfully",
        "user": {
            "id": current_admin.id,
            "full_name": current_admin.full_name,
            "email": current_admin.email,
            "role": current_admin.role,
            "department": current_admin.department
        }
    }


@router.get("/auth/verify")
def verify_admin_token(
    current_admin: User = Depends(get_current_admin)
):
    """Verify admin token"""
    return {
        "valid": True,
        "user": {
            "id": current_admin.id,
            "full_name": current_admin.full_name,
            "email": current_admin.email,
            "role": current_admin.role
        }
    }


# ==================== CHANGE PASSWORD ENDPOINT ====================
@router.post("/auth/change-password")
def change_password(
    data: ChangePasswordRequest,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """Change admin password"""
    
    # ✅ Verify current password
    if not verify_password(data.current_password, current_admin.password):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    
    # ✅ Check new password matches confirm
    if data.new_password != data.confirm_password:
        raise HTTPException(status_code=400, detail="Passwords do not match")
    
    # ✅ Validate password strength
    if len(data.new_password) < 8:
        raise HTTPException(status_code=400, detail="Password must be at least 8 characters")
    
    if not any(c.isupper() for c in data.new_password):
        raise HTTPException(status_code=400, detail="Password must contain at least one uppercase letter")
    
    if not any(c.islower() for c in data.new_password):
        raise HTTPException(status_code=400, detail="Password must contain at least one lowercase letter")
    
    if not any(c.isdigit() for c in data.new_password):
        raise HTTPException(status_code=400, detail="Password must contain at least one number")
    
    if not any(c in "!@#$%^&*" for c in data.new_password):
        raise HTTPException(status_code=400, detail="Password must contain at least one special character (!@#$%^&*)")
    
    # ✅ Hash and save new password
    current_admin.password = hash_password_local(data.new_password)
    db.commit()
    
    return {"message": "Password changed successfully"}


# ==================== 2FA ENDPOINTS ====================
@router.get("/auth/2fa/status")
def get_2fa_status(
    current_admin: User = Depends(get_current_admin)
):
    """Get 2FA status"""
    return {
        "enabled": getattr(current_admin, 'two_factor_enabled', False),
        "setup_completed": getattr(current_admin, 'two_factor_setup_completed', False),
    }


@router.post("/auth/2fa/setup")
def setup_2fa(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """Setup 2FA - Generate secret and QR code"""
    
    # Generate secret
    secret = pyotp.random_base32()
    
    # Store secret temporarily (you might want to store in a separate table or temp storage)
    # For now, we'll store it in the user model if you have fields for it
    # If not, you'll need to add: two_factor_secret = Column(String, nullable=True)
    # current_admin.two_factor_secret = secret
    
    # Generate QR code
    totp = pyotp.TOTP(secret)
    provisioning_uri = totp.provisioning_uri(current_admin.email, issuer_name="Support Hub")
    
    qr = qrcode.QRCode(version=1, box_size=10, border=5)
    qr.add_data(provisioning_uri)
    qr.make(fit=True)
    img = qr.make_image(fill_color="black", back_color="white")
    
    # Convert QR code to base64
    buffered = BytesIO()
    img.save(buffered, format="PNG")
    qr_base64 = base64.b64encode(buffered.getvalue()).decode()
    
    # Generate backup codes
    import secrets
    backup_codes = [secrets.token_hex(4).upper() for _ in range(10)]
    
    return {
        "secret": secret,
        "qr_code": f"data:image/png;base64,{qr_base64}",
        "backup_codes": backup_codes
    }


@router.post("/auth/2fa/verify")
def verify_2fa_code(
    data: TwoFactorVerifyRequest,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """Verify 2FA code"""
    
    # Get the secret (you should retrieve from user model or session)
    # For now, we'll assume it's stored in the user model
    secret = getattr(current_admin, 'two_factor_secret', None)
    if not secret:
        raise HTTPException(status_code=400, detail="2FA not set up")
    
    totp = pyotp.TOTP(secret)
    if not totp.verify(data.code):
        raise HTTPException(status_code=400, detail="Invalid 2FA code")
    
    current_admin.two_factor_enabled = True
    current_admin.two_factor_setup_completed = True
    db.commit()
    
    return {"message": "2FA verified and enabled"}


@router.post("/auth/2fa/enable")
def enable_2fa(
    data: TwoFactorEnableRequest,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """Enable 2FA"""
    
    secret = getattr(current_admin, 'two_factor_secret', None)
    if not secret:
        raise HTTPException(status_code=400, detail="2FA not set up")
    
    totp = pyotp.TOTP(secret)
    if not totp.verify(data.code):
        raise HTTPException(status_code=400, detail="Invalid 2FA code")
    
    current_admin.two_factor_enabled = True
    current_admin.two_factor_setup_completed = True
    db.commit()
    
    return {"message": "2FA enabled successfully"}


@router.post("/auth/2fa/disable")
def disable_2fa(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """Disable 2FA"""
    
    current_admin.two_factor_enabled = False
    current_admin.two_factor_secret = None
    current_admin.two_factor_setup_completed = False
    db.commit()
    
    return {"message": "2FA disabled successfully"}


# ==================== SESSIONS & LOGIN HISTORY ENDPOINTS ====================
@router.get("/auth/sessions")
def get_active_sessions(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
    request: Request = None
):
    """Get active admin sessions"""
    
    current_session_ip = get_client_info(request)["ip_address"]
    current_session_device = get_client_info(request)["device_type"]
    
    # Get last 10 sessions for the admin
    sessions = db.query(LoginHistory).filter(
        LoginHistory.user_id == current_admin.id
    ).order_by(
        desc(LoginHistory.login_time)
    ).limit(10).all()
    
    return [
        {
            "id": session.id,
            "browser": session.browser or "Unknown",
            "device": session.device_type or "Unknown",
            "os": session.operating_system or "Unknown",
            "ip": session.ip_address or "Unknown",
            "login_time": session.login_time,
            "current": (
                session.ip_address == current_session_ip and 
                session.device_type == current_session_device and
                session.id == sessions[0].id if sessions else False
            )
        }
        for session in sessions
    ]


@router.get("/auth/login-history")
def get_login_history(
    limit: int = 50,
    offset: int = 0,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """Get admin login history"""
    
    total = db.query(LoginHistory).filter(LoginHistory.user_id == current_admin.id).count()
    
    history = db.query(LoginHistory).filter(
        LoginHistory.user_id == current_admin.id
    ).order_by(
        desc(LoginHistory.login_time)
    ).offset(offset).limit(limit).all()
    
    return {
        "total": total,
        "limit": limit,
        "offset": offset,
        "history": [
            {
                "id": entry.id,
                "login_time": entry.login_time,
                "ip_address": entry.ip_address,
                "device_type": entry.device_type,
                "browser": entry.browser,
                "operating_system": entry.operating_system,
                "login_status": entry.login_status,
            }
            for entry in history
        ]
    }


@router.delete("/auth/sessions/{session_id}")
def revoke_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
    request: Request = None
):
    """Revoke a specific session"""
    
    session = db.query(LoginHistory).filter(
        LoginHistory.id == session_id,
        LoginHistory.user_id == current_admin.id
    ).first()
    
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    current_ip = get_client_info(request)["ip_address"]
    current_device = get_client_info(request)["device_type"]
    
    # Don't allow revoking current session
    if session.ip_address == current_ip and session.device_type == current_device:
        raise HTTPException(status_code=400, detail="Cannot revoke current session")
    
    # Delete the session (or mark as revoked)
    db.delete(session)
    db.commit()
    
    return {"message": "Session revoked successfully"}


@router.post("/auth/sessions/revoke-all")
def revoke_all_sessions(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
    request: Request = None
):
    """Revoke all sessions except current"""
    
    current_ip = get_client_info(request)["ip_address"]
    current_device = get_client_info(request)["device_type"]
    
    # Get current session ID (most recent)
    current_session = db.query(LoginHistory).filter(
        LoginHistory.user_id == current_admin.id
    ).order_by(
        desc(LoginHistory.login_time)
    ).first()
    
    # Delete all sessions except current
    sessions_to_delete = db.query(LoginHistory).filter(
        LoginHistory.user_id == current_admin.id,
        LoginHistory.id != current_session.id
    ).all()
    
    for session in sessions_to_delete:
        db.delete(session)
    
    db.commit()
    
    return {"message": f"Revoked {len(sessions_to_delete)} sessions"}


# ==================== PROFILE IMAGE ENDPOINTS ====================
@router.post("/auth/upload-profile-image")
async def upload_profile_image(
    profile_picture: UploadFile = File(...),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    """Upload admin profile image"""
    try:
        if not profile_picture.content_type.startswith('image/'):
            raise HTTPException(status_code=400, detail="File must be an image")
        
        file_size = 0
        chunk_size = 1024 * 1024
        while chunk := await profile_picture.read(chunk_size):
            file_size += len(chunk)
            if file_size > 5 * 1024 * 1024:
                raise HTTPException(status_code=400, detail="File size must be less than 5MB")
        await profile_picture.seek(0)
        
        ext = profile_picture.filename.split(".")[-1]
        filename = f"admin_{current_admin.id}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.{ext}"
        filepath = PROFILE_DIR / filename
        
        with open(filepath, "wb") as buffer:
            shutil.copyfileobj(profile_picture.file, buffer)
        
        if current_admin.profile_picture:
            old_path = PROFILE_DIR / current_admin.profile_picture
            if old_path.exists() and old_path != filepath:
                try:
                    old_path.unlink()
                except Exception as e:
                    print(f"Error deleting old file: {str(e)}")
        
        current_admin.profile_picture = filename
        db.commit()
        db.refresh(current_admin)
        
        image_url = f"http://localhost:8000/profilepic_uploads/{filename}"
        
        return {
            "message": "Profile picture uploaded successfully",
            "profile_picture": filename,
            "image_url": image_url
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error uploading profile image: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to upload image: {str(e)}")


@router.delete("/auth/remove-profile-image")
def remove_profile_image(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    """Remove admin profile image"""
    if current_admin.profile_picture:
        file_path = PROFILE_DIR / current_admin.profile_picture
        if file_path.exists():
            try:
                file_path.unlink()
            except Exception as e:
                print(f"Error deleting file: {str(e)}")
        
        current_admin.profile_picture = None
        db.commit()
    
    return {"message": "Profile picture removed successfully"}


# ==================== DASHBOARD STATS ====================
@router.get("/dashboard/stats")
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """Get basic dashboard statistics"""
    
    total_tickets = db.query(Ticket).count()
    active_tickets = db.query(Ticket).filter(Ticket.status.in_(["Open", "InProgress"])).count()
    in_progress_tickets = db.query(Ticket).filter(Ticket.status == "InProgress").count()
    completed_tickets = db.query(Ticket).filter(Ticket.status.in_(["Completed", "Resolved"])).count()
    
    total_users = db.query(User).filter(User.role == "user").count()
    active_users = db.query(User).filter(
        User.role == "user",
        User.is_online == True
    ).count()
    total_admins = db.query(User).filter(User.role.in_(["admin", "super_admin", "superadmin"])).count()
    
    unread_notifications = db.query(AdminNotification).filter(
        AdminNotification.is_read == False
    ).count()
    
    return {
        "total_tickets": total_tickets,
        "active_tickets": active_tickets,
        "in_progress_tickets": in_progress_tickets,
        "completed_tickets": completed_tickets,
        "total_users": total_users,
        "active_users": active_users,
        "total_admins": total_admins,
        "unread_notifications": unread_notifications
    }


# ==================== ROLE MANAGEMENT ENDPOINTS ====================
@router.post("/roles")
def create_role(
    role_name: str,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """Create a new role"""
    # Check if user has permission (Super Admin only)
    if current_admin.role.lower() not in ["super_admin", "superadmin"]:
        raise HTTPException(
            status_code=403,
            detail="Only Super Admin can create roles"
        )
    
    existing = db.query(RoleMaster).filter(
        RoleMaster.role_name == role_name
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Role already exists"
        )

    role = RoleMaster(
        role_name=role_name
    )

    db.add(role)
    db.commit()
    db.refresh(role)

    return {
        "message": "Role created successfully",
        "role": {
            "id": role.id,
            "role_name": role.role_name
        }
    }


@router.get("/roles")
def get_roles(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """Get all active roles"""
    roles = db.query(RoleMaster).filter(
        RoleMaster.is_active == True
    ).all()

    return [
        {
            "id": role.id,
            "role_name": role.role_name,
            "is_active": role.is_active
        }
        for role in roles
    ]


@router.put("/roles/{role_id}")
def update_role(
    role_id: int,
    role_name: str,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """Update an existing role"""
    # Check if user has permission (Super Admin only)
    if current_admin.role.lower() not in ["super_admin", "superadmin"]:
        raise HTTPException(
            status_code=403,
            detail="Only Super Admin can update roles"
        )
    
    role = db.query(RoleMaster).filter(
        RoleMaster.id == role_id
    ).first()

    if not role:
        raise HTTPException(
            status_code=404,
            detail="Role not found"
        )

    role.role_name = role_name
    db.commit()

    return {
        "message": "Role updated successfully",
        "role": {
            "id": role.id,
            "role_name": role.role_name
        }
    }


@router.delete("/roles/{role_id}")
def delete_role(
    role_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """Soft delete a role"""
    # Check if user has permission (Super Admin only)
    if current_admin.role.lower() not in ["super_admin", "superadmin"]:
        raise HTTPException(
            status_code=403,
            detail="Only Super Admin can delete roles"
        )
    
    role = db.query(RoleMaster).filter(
        RoleMaster.id == role_id
    ).first()

    if not role:
        raise HTTPException(
            status_code=404,
            detail="Role not found"
        )

    role.is_active = False
    db.commit()

    return {
        "message": "Role deleted successfully"
    }


# ==================== USER MANAGEMENT ENDPOINTS ====================
@router.post("/users/send-credentials/{user_id}")
def send_credentials(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    """Send login credentials to a user"""
    # Only Super Admin
    if current_user.role.lower() not in ["super_admin", "superadmin"]:
        raise HTTPException(
            status_code=403,
            detail="Only Super Admin can send credentials"
        )

    # Find user
    user = db.query(User).filter(
        User.id == user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    # Generate secure temporary password
    alphabet = string.ascii_letters + string.digits

    temp_password = (
        "Temp@"
        + "".join(secrets.choice(alphabet) for _ in range(8))
    )

    # Save HASHED temporary password in database
    user.password = hash_password(temp_password)

    # Generate password reset/set token
    token = str(uuid.uuid4())

    user.invite_token = token
    user.token_expiry = datetime.utcnow() + timedelta(hours=24)

    db.commit()

    # Create reset password link
    user_login_url = get_user_login_url()

    # Send email
    send_email(
        to_email=user.email,
        subject="Your Support Hub Account Credentials",
        body=f"""
        <html>
        <body style="margin:0; padding:0; background-color:#f4f6f8;
                     font-family:Arial, sans-serif;">

            <div style="max-width:600px; margin:30px auto;
                        background:#ffffff; padding:35px;
                        border-radius:10px;">

                <h2 style="color:#1e293b;">
                    Welcome to Support Hub
                </h2>

                <p>Hello <strong>{user.full_name}</strong>,</p>

                <p>
                    Your account has been created successfully.
                    Please find your login credentials below.
                </p>

                <div style="background:#f8fafc;
                            padding:20px;
                            margin:25px 0;
                            border-radius:8px;
                            border:1px solid #e2e8f0;">

                    <p>
                        <strong>Email</strong><br>
                        {user.email}
                    </p>

                    <p>
                        <strong>Temporary Password</strong><br>
                        {temp_password}
                    </p>

                    <p>
                        <strong>Role</strong><br>
                        {user.role}
                    </p>

                </div>

                <p>
                    Please use your temporary password to login to your account.
                </p>

                <div style="margin:30px 0;">
                    <a href="{user_login_url}"
                       style="
                           background:#2563eb;
                           color:#ffffff;
                           padding:12px 25px;
                           text-decoration:none;
                           border-radius:6px;
                           font-weight:bold;
                           display:inline-block;
                       ">
                        Login to Support Hub
                    </a>
                </div>

                <p style="color:#64748b; font-size:14px;">
                    For security reasons, you will be required to change
                    your temporary password after your first login.
                </p>

                <hr style="border:none;
                           border-top:1px solid #e2e8f0;
                           margin:30px 0;">

                <p>
                    Regards,<br>
                    <strong>Support Hub Team</strong>
                </p>

            </div>

        </body>
        </html>
        """
    )

    return {
        "message": f"Login credentials sent successfully to {user.email}"
    }


@router.put("/users/{user_id}/role")
def update_user_role(
    user_id: int,
    data: UserRoleUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    """Update a user's role"""
    # Check if user has permission (Super Admin only)
    if current_user.role.lower() not in ["super_admin", "superadmin"]:
        raise HTTPException(
            status_code=403,
            detail="Only Super Admin can update user roles"
        )
    
    # Find user
    user = db.query(User).filter(
        User.id == user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    # Check selected role exists in role_master
    role = db.query(RoleMaster).filter(
        RoleMaster.role_name == data.role,
        RoleMaster.is_active == True
    ).first()

    if not role:
        raise HTTPException(
            status_code=400,
            detail="Selected role not found in Role Master"
        )

    # Store previous role before changing
    user.previous_role = user.role
    
    # Change role
    user.role = role.role_name

    db.commit()
    db.refresh(user)

    return {
        "message": "Role changed successfully",
        "user_id": user.id,
        "role": user.role,
        "previous_role": user.previous_role
    }