# from fastapi import APIRouter, Depends, HTTPException, Request, Response
# from sqlalchemy.orm import Session
# from datetime import datetime, timedelta
# from fastapi.security import HTTPBearer
# from jose import jwt, JWTError
# from passlib.context import CryptContext
# from pydantic import BaseModel, EmailStr
# from email.mime.text import MIMEText
# from dotenv import load_dotenv
# from fastapi import Form
# from fastapi.responses import HTMLResponse
# import smtplib
# import os
# import random
# import uuid
# from pathlib import Path

# from fastapi_app.core.database import get_db
# from fastapi_app.models.user import User
# from fastapi_app.models.module import Module
# from fastapi_app.models.role_permission import RolePermission
# from fastapi_app.models.otp import OTP
# router = APIRouter(
#     prefix="/auth",
#     tags=["Authentication"]
# )

# @router.get("/test-cookie")
# def test_cookie(response: Response):

#     response.set_cookie(
#         key="test_cookie",
#         value="hello",
#         httponly=True,
#         secure=False,
#         samesite="lax",
#         path="/"
#     )

#     return {"message": "cookie set"}


# BASE_DIR = Path(__file__).resolve().parent.parent
# load_dotenv(BASE_DIR / ".env")

# EMAIL_HOST = os.getenv("EMAIL_HOST")
# EMAIL_PORT = int(os.getenv("EMAIL_PORT"))
# EMAIL_USERNAME = os.getenv("EMAIL_USERNAME")
# EMAIL_PASSWORD = os.getenv("EMAIL_PASSWORD")
# SECRET_KEY = "mysecretkey"
# ALGORITHM = "HS256"
# ACCESS_TOKEN_EXPIRE_MINUTES = 60

# pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# class UserCreate(BaseModel):
#     email: EmailStr
#     password: str
#     full_name: str
#     department: str

# class LoginRequest(BaseModel):
#     email: str
#     password: str

# class OTPRequest(BaseModel):
#     email: EmailStr

# class VerifyOTPRequest(BaseModel):
#     email: EmailStr
#     otp: str

# class ResetPasswordRequest(BaseModel):
#     email: EmailStr
#     new_password: str
#     confirm_password: str

# class ChangePasswordRequest(BaseModel):
#     old_password: str
#     new_password: str
#     confirm_password: str

# def hash_password(password: str):
#     hashed = pwd_context.hash(password)
#     print("HASHED PASSWORD:", hashed)   # 🔥 DEBUG LINE
#     return hashed

# def verify_password(plain_password, hashed_password):
#     return pwd_context.verify(plain_password, hashed_password)

# def create_access_token(data: dict):
#     to_encode = data.copy()

#     expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
#     to_encode.update({"exp": expire})
    
#     return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

# def generate_otp():
#     return str(random.randint(100000, 999999))

# security = HTTPBearer()

# def get_current_user(request: Request, db: Session = Depends(get_db)):
#     token = request.cookies.get("access_token")

#     if not token:
#         raise HTTPException(status_code=401, detail="Not authenticated")

#     try:
#         payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
#         email = payload.get("sub")

#         if email is None:
#             raise HTTPException(status_code=401, detail="Invalid token")

#         user = db.query(User).filter(User.email == email).first()

#         if not user:
#             raise HTTPException(status_code=404, detail="User not found")

#         return user

#     except JWTError:
#         raise HTTPException(status_code=401, detail="Invalid token")

# def create_refresh_token(data: dict):
#     to_encode = data.copy()
#     expire = datetime.utcnow() + timedelta(days=7)  # long expiry
#     to_encode.update({"exp": expire})
#     return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

# def send_email(to_email: str, subject: str, body: str):
#     msg = MIMEText(body)
#     msg["Subject"] = subject
#     msg["From"] = EMAIL_USERNAME
#     msg["To"] = to_email

#     try:
#         print("Connecting to SMTP server...")
#         server = smtplib.SMTP(EMAIL_HOST, EMAIL_PORT)
    
#         print("Starting TLS...")
#         server.starttls()
    
#         print("Logging in...")
#         server.login(EMAIL_USERNAME, EMAIL_PASSWORD)
    
#         print("Sending email...")
#         server.sendmail(EMAIL_USERNAME, to_email, msg.as_string())
    
#         server.quit()
#         print("Email sent successfully")

#     except Exception as e:
#         print("Email failed:", str(e))

# @router.post("/create-super-admin", include_in_schema=False)
# def create_super_admin(data: UserCreate, db: Session = Depends(get_db)):
    
#     print("RAW PASSWORD:", data.password)

#     hashed_pwd = hash_password(data.password)

#     print("HASHED PASSWORD:", hashed_pwd)

#     new_user = User(
#     email=data.email,
#     password=hashed_pwd,
#     full_name=data.full_name,
#     department=data.department,
#     role="superadmin"
# )

#     db.add(new_user)
#     db.commit()
#     db.refresh(new_user)

#     return {"message": "Super admin created"}


# # ✅ LOGIN
# @router.post("/login")
# def login(data: LoginRequest, response: Response, db: Session = Depends(get_db)):

#     user = db.query(User).filter(User.email == data.email).first()

#     if not user:
#        raise HTTPException(status_code=400, detail="User not found")

#     if not user.password:
#        raise HTTPException(status_code=400, detail="Password not set. Check email invite.")

#     if not verify_password(data.password, user.password):
#        raise HTTPException(status_code=400, detail="Invalid password")
    
#     user.last_login_at = datetime.utcnow()
#     db.commit()

#     user.is_online = True
#     db.commit()

#     access_token = create_access_token({"sub": user.email})
#     refresh_token = create_refresh_token({"sub": user.email,"role": user.role})

#     # ✅ Store in cookies
#     response.set_cookie(
#         key="access_token",
#         value=access_token,
#         httponly=True,  
#         secure=False, 
#         samesite="lax",
#         max_age=900,
#         path="/"
#     )

#     response.set_cookie(
#         key="refresh_token",
#         value=refresh_token,
#         httponly=True,
#         secure=False,
#         samesite="lax",
#         max_age=900,
#         path="/"
#     )
#     return {
#     "message": "Login successful",
#     "user": {
#         "id": user.id,
#         "full_name": user.full_name,
#         "email": user.email,
#         "role": user.role,
#         "department": user.department
#     }
# }
#     # return {"message": "Login successful"}


# # ✅ SEND OTP
# @router.post("/send-otp")
# def send_otp(email: str, db: Session = Depends(get_db)):

#     user = db.query(User).filter(User.email == email).first()
#     if not user:
#         raise HTTPException(status_code=400, detail="User not found")

#     otp_code = generate_otp()

#     new_otp = OTP(
#         email=email,
#         otp=otp_code,
#         expiry_time=datetime.utcnow() + timedelta(minutes=5),
#         is_used=False
#     )

#     db.add(new_otp)
#     db.commit()

#     send_email(
#         to_email=email,
#         subject="Your OTP Code",
#         body=f"Your OTP is: {otp_code}"
#     )

#     return {"message": "OTP sent successfully"}


# @router.get("/set-password", response_class=HTMLResponse)
# def set_password_page(token: str):
#     return f"""
#     <html>
#     <body>
#         <h1>Set Your Password</h1>

#         <form method="post" action="/set-password?token={token}">
#             Password:<br>
#             <input type="password" name="password"><br><br>

#             Confirm Password:<br>
#             <input type="password" name="confirm_password"><br><br>

#             <button type="submit">Submit</button>
#         </form>
#     </body>
#     </html>
#     """

# @router.post("/set-password")
# def set_password(
#     token: str,
#     password: str = Form(...),
#     confirm_password: str = Form(...),
#     db: Session = Depends(get_db)
# ):
#     if password != confirm_password:
#         raise HTTPException(status_code=400, detail="Passwords do not match")

#     user = db.query(User).filter(User.invite_token == token).first()

#     if not user:
#         raise HTTPException(status_code=400, detail="Invalid token")

#     user.password = hash_password(password)
#     user.invite_token = None
#     db.commit()

#     return HTMLResponse("""
#     <h2>Password set successfully ✅</h2>
#     <p>You can now close this page and login.</p>
#     """)


# @router.post("/verify-otp")
# def verify_otp(email: str, otp: str, db: Session = Depends(get_db)):

#     otp_record = db.query(OTP).filter(
#         OTP.email == email,
#         OTP.otp == otp
#     ).first()

#     if not otp_record:
#         raise HTTPException(status_code=400, detail="Invalid OTP")

#     if otp_record.is_used:
#         raise HTTPException(status_code=400, detail="OTP already used")

#     if otp_record.expiry_time is None or otp_record.expiry_time < datetime.utcnow():
#         raise HTTPException(status_code=400, detail="OTP expired")

#     otp_record.is_used = True
#     db.commit()

#     return {"message": "OTP verified successfully"}

#     otp_record = db.query(OTP).filter(
#     OTP.email == data.email,
#     OTP.is_used == True
#     ).order_by(OTP.created_at.desc()).first()

# @router.post("/reset-password")
# def reset_password(data: ResetPasswordRequest, db: Session = Depends(get_db)):

#     if data.new_password != data.confirm_password:
#         raise HTTPException(status_code=400, detail="Passwords do not match")

#     otp_record = db.query(OTP).filter(
#         OTP.email == data.email,
#         OTP.is_used == True
#     ).first()

#     if not otp_record:
#         raise HTTPException(
#             status_code=400,
#             detail="You must verify OTP before resetting password"
#         )

#     user = db.query(User).filter(User.email == data.email).first()

#     if not user:
#         raise HTTPException(status_code=400, detail="User not found")

#     user.password = hash_password(data.new_password)
#     db.commit()

#     return {"message": "Password reset successful"}

# # ✅ RESEND OTP
# @router.post("/resend-otp")
# def resend_otp(email: str, db: Session = Depends(get_db)):

#     user = db.query(User).filter(User.email == email).first()
#     if not user:
#         raise HTTPException(status_code=404, detail="User not found")

#     # invalidate old OTPs
#     old_otps = db.query(OTP).filter(
#         OTP.email == email,
#         OTP.is_used == False
#     ).all()

#     for otp in old_otps:
#         otp.is_used = True

#     otp_code = generate_otp()

#     new_otp = OTP(
#         email=email,
#         otp=otp_code,
#         expiry_time=datetime.utcnow() + timedelta(minutes=5),
#         is_used=False
#     )

#     db.add(new_otp)
#     db.commit()

#     print("New OTP:", otp_code)

#     return {"message": "OTP resent successfully"}


# # ✅ PROTECTED ROUTE
# @router.get("/protected", include_in_schema=False)
# def protected_route(current_user: str = Depends(get_current_user)):
#     return {"message": f"Hello {current_user}, you are authorized!"}
    
# @router.post("/refresh-token")
# def refresh_token(request: Request, response: Response):

#     refresh_token = request.cookies.get("refresh_token")

#     if not refresh_token:
#         raise HTTPException(status_code=401, detail="No refresh token")

#     try:
#         payload = jwt.decode(refresh_token, SECRET_KEY, algorithms=[ALGORITHM])
#         email = payload.get("sub")

#         if email is None:
#             raise HTTPException(status_code=401, detail="Invalid refresh token")

#         # create new access token
#         new_access_token = create_access_token({"sub": email})

#         # update cookie
#         response.set_cookie(
#             key="access_token",
#             value=new_access_token,
#             httponly=True,
#             secure=False,
#             samesite="lax"
#         )

#         return {"message": "Access token refreshed"}

#     except JWTError:
#         raise HTTPException(status_code=401, detail="Invalid refresh token")

# @router.post("/logout")
# def logout(
#     response: Response,
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     current_user.is_online = False
#     db.commit()

#     response.delete_cookie("access_token")
#     response.delete_cookie("refresh_token")

#     return {"message": "Logged out successfully"}

# @router.post("/change-password")
# def change_password(
#     data: ChangePasswordRequest,
#     db: Session = Depends(get_db),
#     current_user: str = Depends(get_current_user)
# ):

#     user = db.query(User).filter(User.email == current_user).first()

#     if not user:
#         raise HTTPException(status_code=404, detail="User not found")

#     # ✅ check old password
#     if not verify_password(data.old_password, user.password):
#         raise HTTPException(status_code=400, detail="Old password is incorrect")

#     # ✅ check new & confirm match
#     if data.new_password != data.confirm_password:
#         raise HTTPException(status_code=400, detail="Passwords do not match")

#     # ✅ update password
#     user.password = hash_password(data.new_password)
#     db.commit()

#     return {"message": "Password changed successfully"}

# def require_roles(allowed_roles: list):
#     def role_checker(current_user = Depends(get_current_user)):
#         if current_user.role not in allowed_roles:
#             raise HTTPException(status_code=403, detail="Not authorized")
#         return current_user
#     return role_checker

# def check_permission(module_name: str):
#     def permission_checker(
#         current_user = Depends(get_current_user),
#         db: Session = Depends(get_db)
#     ):
#         module = db.query(Module).filter(Module.name == module_name).first()

#         if not module:
#             raise HTTPException(status_code=404, detail="Module not found")

#         permission = db.query(RolePermission).filter(
#             RolePermission.role == current_user.role,
#             RolePermission.module_id == module.id
#         ).first()

#         if not permission or not permission.is_enabled:
#             raise HTTPException(status_code=403, detail="Access denied")

#         return current_user

#     return permission_checker

# @router.post("/forgot-password")
# def forgot_password(email: str, db: Session = Depends(get_db)):

#     user = db.query(User).filter(User.email == email).first()

#     if not user:
#         raise HTTPException(status_code=404, detail="User not found")

#     # generate token
#     reset_token = str(uuid.uuid4())

#     user.invite_token = reset_token
#     db.commit()

#     # reset link
#     reset_link = f"http://127.0.0.1:8000/set-password?token={reset_token}"

#     # send email
#     send_email(
#         to_email=user.email,
#         subject="Reset Your Password",
#         body=f"Click this link to reset password:\n\n{reset_link}"
#     )

#     return {"message": "Password reset link sent to email"}


from fastapi import APIRouter, Depends, HTTPException, Request, Response
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from fastapi.security import HTTPBearer
from jose import jwt, JWTError
from passlib.context import CryptContext
from pydantic import BaseModel, EmailStr
from email.mime.text import MIMEText
from dotenv import load_dotenv
from fastapi import Form
from fastapi.responses import HTMLResponse
import smtplib
import os
import random
import uuid
from pathlib import Path

from fastapi_app.core.database import get_db
from fastapi_app.models.user import User
from fastapi_app.models.module import Module
from fastapi_app.models.role_permission import RolePermission
from fastapi_app.models.otp import OTP
from fastapi_app.models.login_history import LoginHistory  # ← ADD THIS
FRONTEND_URL = os.getenv("FRONTEND_URL")

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


def get_client_info(request: Request):
    """Extract client information from request for login history"""
    
    # Get IP address
    ip_address = request.headers.get("x-forwarded-for")
    if not ip_address:
        ip_address = request.client.host if request.client else "unknown"
    
    # Get user agent
    user_agent = request.headers.get("user-agent", "")
    
    # Device detection
    device_type = "Desktop"
    if "Mobile" in user_agent or "Android" in user_agent or "iPhone" in user_agent:
        device_type = "Mobile"
    elif "Tablet" in user_agent or "iPad" in user_agent:
        device_type = "Tablet"
    
    # Browser detection
    browser = "Unknown"
    if "Chrome" in user_agent:
        browser = "Chrome"
    elif "Firefox" in user_agent:
        browser = "Firefox"
    elif "Safari" in user_agent:
        browser = "Safari"
    elif "Edge" in user_agent:
        browser = "Edge"
    elif "Opera" in user_agent:
        browser = "Opera"
    
    # OS detection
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


@router.get("/test-cookie")
def test_cookie(response: Response):
    response.set_cookie(
        key="test_cookie",
        value="hello",
        httponly=True,
        secure=False,
        samesite="lax",
        path="/"
    )
    return {"message": "cookie set"}


BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

EMAIL_HOST = os.getenv("EMAIL_HOST")
EMAIL_PORT = int(os.getenv("EMAIL_PORT"))
EMAIL_USERNAME = os.getenv("EMAIL_USERNAME")
EMAIL_PASSWORD = os.getenv("EMAIL_PASSWORD")
SECRET_KEY = "mysecretkey"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    department: str

class LoginRequest(BaseModel):
    email: str
    password: str

class OTPRequest(BaseModel):
    email: EmailStr

class VerifyOTPRequest(BaseModel):
    email: EmailStr
    otp: str

class ResetPasswordRequest(BaseModel):
    email: EmailStr
    new_password: str
    confirm_password: str

class ChangePasswordRequest(BaseModel):
    old_password: str
    new_password: str
    confirm_password: str


def hash_password(password: str):
    hashed = pwd_context.hash(password)
    print("HASHED PASSWORD:", hashed)
    return hashed


def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


def generate_otp():
    return str(random.randint(100000, 999999))


security = HTTPBearer()


def get_current_user(request: Request, db: Session = Depends(get_db)):
    token = request.cookies.get("iwf_user_access_token")

    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email = payload.get("sub")

        if email is None:
            raise HTTPException(status_code=401, detail="Invalid token")

        user = db.query(User).filter(User.email == email).first()

        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        return user

    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")


def create_refresh_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(days=7)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


def send_email(to_email: str, subject: str, body: str):
    msg = MIMEText(body, "html")  # ← Change to "html"
    msg["Subject"] = subject
    msg["From"] = EMAIL_USERNAME
    msg["To"] = to_email
    try:
        print("Connecting to SMTP server...")
        server = smtplib.SMTP(EMAIL_HOST, EMAIL_PORT)
        print("Starting TLS...")
        server.starttls()
        print("Logging in...")
        server.login(EMAIL_USERNAME, EMAIL_PASSWORD)
        print("Sending email...")
        server.sendmail(EMAIL_USERNAME, to_email, msg.as_string())
        server.quit()
        print("Email sent successfully")
    except Exception as e:
        print("Email failed:", str(e))


@router.post("/create-super-admin", include_in_schema=False)
def create_super_admin(data: UserCreate, db: Session = Depends(get_db)):
    print("RAW PASSWORD:", data.password)
    hashed_pwd = hash_password(data.password)
    print("HASHED PASSWORD:", hashed_pwd)

    new_user = User(
        email=data.email,
        password=hashed_pwd,
        full_name=data.full_name,
        department=data.department,
        role="superadmin"
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {"message": "Super admin created"}

# ✅ LOGIN WITH HISTORY RECORDING AND ALERTS
# @router.post("/login")
# def login(data: LoginRequest, request: Request, response: Response, db: Session = Depends(get_db)):
#     user = db.query(User).filter(User.email == data.email).first()

#     if not user:
#         raise HTTPException(status_code=400, detail="User not found")

#     if not user.password:
#         raise HTTPException(status_code=400, detail="Password not set. Check email invite.")

#     if not verify_password(data.password, user.password):
#         raise HTTPException(status_code=400, detail="Invalid password")
    
#     user.last_login_at = datetime.utcnow()
#     user.is_online = True
#     db.commit()

#     # ✅ RECORD LOGIN HISTORY
#     try:
#         client_info = get_client_info(request)
#         login_record = LoginHistory(
#             user_id=user.id,
#             login_time=datetime.now(),
#             ip_address=client_info["ip_address"],
#             device_type=client_info["device_type"],
#             browser=client_info["browser"],
#             operating_system=client_info["operating_system"],
#             login_status="success",
#         )
#         db.add(login_record)
#         db.commit()
#         print(f"Login recorded for user {user.email} from {client_info['device_type']}")
        
#         # ✅ SEND LOGIN ALERT EMAIL (if enabled)
#         if user.login_alerts:
#             # Check if this is a new device
#             previous_login = db.query(LoginHistory).filter(
#                 LoginHistory.user_id == user.id,
#                 LoginHistory.id != login_record.id
#             ).order_by(LoginHistory.login_time.desc()).first()
            
#             is_new_device = False
#             if previous_login:
#                 if (previous_login.device_type != client_info['device_type'] or
#                     previous_login.browser != client_info['browser'] or
#                     previous_login.operating_system != client_info['operating_system']):
#                     is_new_device = True
#             else:
#                 is_new_device = True
            
#             # Create a restriction token (for blocking the device)
#             import secrets
#             restriction_token = secrets.token_urlsafe(32)
            
#             # Store restriction token temporarily (you can use a cache or a new table)
#             # For now, we'll store in a simple way or you can create a pending_alerts table
            
#             # Send email alert with restrict link
#             email_body = f"""
#             <!DOCTYPE html>
#             <html>
#             <head>
#                 <style>
#                     body {{ font-family: Arial, sans-serif; }}
#                     .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
#                     .header {{ background: linear-gradient(135deg, #dc2626, #ef4444); color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }}
#                     .content {{ padding: 20px; border: 1px solid #e0e0e0; border-top: none; border-radius: 0 0 10px 10px; }}
#                     .device-details {{ background: #f3f4f6; padding: 15px; border-radius: 8px; margin: 15px 0; }}
#                     .restrict-btn {{ display: inline-block; background: #dc2626; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; margin: 10px 0; }}
#                     .restrict-btn:hover {{ background: #b91c1c; }}
#                     .ignore-btn {{ display: inline-block; background: #6b7280; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; margin: 10px 0; }}
#                     .footer {{ text-align: center; padding: 20px; color: #666; font-size: 12px; }}
#                 </style>
#             </head>
#             <body>
#                 <div class="container">
#                     <div class="header">
#                         <h2>⚠️ Security Alert: New Login Detected</h2>
#                     </div>
#                     <div class="content">
#                         <p>Hello <strong>{user.full_name or user.email}</strong>,</p>
                        
#                         <p>Someone just logged into your account from a new device.</p>
                        
#                         <div class="device-details">
#                             <h3>📍 Login Details:</h3>
#                             <p><strong>Time:</strong> {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}</p>
#                             <p><strong>Device:</strong> {client_info['device_type']}</p>
#                             <p><strong>Browser:</strong> {client_info['browser']}</p>
#                             <p><strong>Operating System:</strong> {client_info['operating_system']}</p>
#                             <p><strong>IP Address:</strong> {client_info['ip_address']}</p>
#                         </div>
                        
#                         <div style="text-align: center;">
#                             <a href="http://localhost:5173/restrict-device?token={restriction_token}&device={client_info['device_type']}" class="restrict-btn">
#                                 🚫 Restrict This Device
#                             </a>
#                         </div>
                        
#                         <p style="margin-top: 20px;">
#                             If it was not you, Kindly use Restrict the device button and change your password for security purpose..!
#                         </p>
                        
#                         <hr style="margin: 20px 0;">
                        
#                         <p style="color: #9ca3af; font-size: 12px;">
#                             This is an automated message from Support Hub. If you didn't request this, please change your password immediately.
#                         </p>
#                     </div>
#                 </div>
#             </body>
#             </html>
#             """
            
#             send_email(
#                 to_email=user.email,
#                 subject="⚠️ Security Alert: Someone logged into your account",
#                 body=email_body
#             )
#             print(f"Login alert email sent to {user.email}")
            
#     except Exception as e:
#         print(f"Failed to record login history or send alert: {str(e)}")

#     access_token = create_access_token({"sub": user.email})
#     refresh_token = create_refresh_token({"sub": user.email, "role": user.role})

#     response.set_cookie(
#         key="access_token",
#         value=access_token,
#         httponly=True,
#         secure=False,
#         samesite="lax",
#         max_age=900,
#         path="/"
#     )

#     response.set_cookie(
#         key="refresh_token",
#         value=refresh_token,
#         httponly=True,
#         secure=False,
#         samesite="lax",
#         max_age=900,
#         path="/"
#     )
    
#     return {
#         "message": "Login successful",
#         "user": {
#             "id": user.id,
#             "full_name": user.full_name,
#             "email": user.email,
#             "role": user.role,
#             "department": user.department
#         },
#         "is_new_device": is_new_device
#     }
@router.post("/login")
def login(data: LoginRequest, request: Request, response: Response, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email).first()

    if not user:
        raise HTTPException(status_code=400, detail="User not found")

    if not user.password:
        raise HTTPException(status_code=400, detail="Password not set. Check email invite.")

    if not verify_password(data.password, user.password):
        raise HTTPException(status_code=400, detail="Invalid password")
    
    user.last_login_at = datetime.utcnow()
    user.is_online = True
    db.commit()

    # Initialize variable
    is_new_device = False
    
    # ✅ RECORD LOGIN HISTORY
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
        
        print("=" * 50)
        print(f"✅ Login recorded for user: {user.email}")
        print(f"   Device: {client_info['device_type']}")
        print(f"   Browser: {client_info['browser']}")
        print(f"   OS: {client_info['operating_system']}")
        print(f"   IP: {client_info['ip_address']}")
        print(f"   Login Alerts Enabled: {user.login_alerts}")
        print("=" * 50)
        
        # ✅ SEND LOGIN ALERT EMAIL (if enabled)
        if user.login_alerts:
            print("📧 Login alerts are ENABLED, checking device...")
            
            # Check if this is a new device
            existing_device = db.query(LoginHistory).filter(
                LoginHistory.user_id == user.id,
                LoginHistory.device_type == client_info["device_type"],
                LoginHistory.browser == client_info["browser"],
                LoginHistory.operating_system == client_info["operating_system"],
                LoginHistory.id != login_record.id
            ).first()

            is_new_device = existing_device is None
            
            # Only send email if it's a new device
            if is_new_device:
                print("📧 SENDING LOGIN ALERT EMAIL...")
                import secrets
                restriction_token = secrets.token_urlsafe(32)
                
                email_body = f"""
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        body {{ font-family: Arial, sans-serif; }}
                        .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                        .header {{ background: linear-gradient(135deg, #dc2626, #ef4444); color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }}
                        .content {{ padding: 20px; border: 1px solid #e0e0e0; border-top: none; border-radius: 0 0 10px 10px; }}
                        .device-details {{ background: #f3f4f6; padding: 15px; border-radius: 8px; margin: 15px 0; }}
                        .restrict-btn {{ display: inline-block; background: #dc2626; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; margin: 10px 0; }}
                        .restrict-btn:hover {{ background: #b91c1c; }}
                        .footer {{ text-align: center; padding: 20px; color: #666; font-size: 12px; }}
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h2>⚠️ Security Alert: New Login Detected</h2>
                        </div>
                        <div class="content">
                            <p>Hello <strong>{user.full_name or user.email}</strong>,</p>
                            
                            <p>Someone just logged into your account from a new device.</p>
                            
                            <div class="device-details">
                                <h3>📍 Login Details:</h3>
                                <p><strong>Time:</strong> {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}</p>
                                <p><strong>Device:</strong> {client_info['device_type']}</p>
                                <p><strong>Browser:</strong> {client_info['browser']}</p>
                                <p><strong>Operating System:</strong> {client_info['operating_system']}</p>
                                <p><strong>IP Address:</strong> {client_info['ip_address']}</p>
                            </div>
                            
                            <div style="text-align: center;">
                                <a href="http://localhost:5173/restrict-device?token={restriction_token}&device={client_info['device_type']}" class="restrict-btn">
                                    🚫 Restrict This Device
                                </a>
                            </div>
                            
                            <p style="margin-top: 20px;">
                                If it was not you, Kindly use Restrict the device button and change your password for security purpose..!
                            </p>
                            
                            <hr style="margin: 20px 0;">
                            
                            <p style="color: #9ca3af; font-size: 12px;">
                                This is an automated message from Support Hub. If you didn't request this, please change your password immediately.
                            </p>
                        </div>
                    </div>
                </body>
                </html>
                """
                
                send_email(
                    to_email=user.email,
                    subject="⚠️ Security Alert: Someone logged into your account",
                    body=email_body
                )
                print(f"✅ Login alert email sent to {user.email}")
            else:
                print(f"📧 NOT sending email - Same device login")
        else:
            print(f"📧 Login alerts DISABLED for {user.email} - no email sent")
            
    except Exception as e:
        print(f"❌ ERROR in login history/alert: {str(e)}")
        import traceback
        traceback.print_exc()

    access_token = create_access_token({"sub": user.email})
    refresh_token = create_refresh_token({"sub": user.email, "role": user.role})

# In your login endpoint
    response.set_cookie(
    key="iwf_user_access_token",
    value=access_token,
    httponly=True,
    secure=False,
    samesite="lax",
    max_age=ACCESS_TOKEN_EXPIRE_MINUTES * 60,  # Should be 3600 (60 min)
    path="/"
)

    response.set_cookie(
    key="iwf_user_refresh_token",
    value=refresh_token,
    httponly=True,
    secure=False,
    samesite="lax",
    max_age=7 * 24 * 60 * 60,  # Should be 604800 (7 days)
    path="/"
    )
    
    return {
        "message": "Login successful",
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "role": user.role,
            "department": user.department
        },
        "is_new_device": is_new_device
    }

# ✅ SEND OTP
@router.post("/send-otp")
def send_otp(email: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(status_code=400, detail="User not found")

    otp_code = generate_otp()

    new_otp = OTP(
        email=email,
        otp=otp_code,
        expiry_time=datetime.utcnow() + timedelta(minutes=5),
        is_used=False
    )

    db.add(new_otp)
    db.commit()

    send_email(
        to_email=email,
        subject="Your OTP Code",
        body=f"Your OTP is: {otp_code}"
    )

    return {"message": "OTP sent successfully"}


@router.get("/set-password", response_class=HTMLResponse)
def set_password_page(token: str):
    return f"""
    <html>
    <body>
        <h1>Set Your Password</h1>
        <form method="post" action="/set-password?token={token}">
            Password:<br>
            <input type="password" name="password"><br><br>
            Confirm Password:<br>
            <input type="password" name="confirm_password"><br><br>
            <button type="submit">Submit</button>
        </form>
    </body>
    </html>
    """


@router.post("/set-password")
def set_password(
    token: str,
    password: str = Form(...),
    confirm_password: str = Form(...),
    db: Session = Depends(get_db)
):
    if password != confirm_password:
        raise HTTPException(status_code=400, detail="Passwords do not match")

    user = db.query(User).filter(User.invite_token == token).first()

    if not user:
        raise HTTPException(status_code=400, detail="Invalid token")

    user.password = hash_password(password)
    user.invite_token = None
    db.commit()

    return HTMLResponse("""
    <h2>Password set successfully ✅</h2>
    <p>You can now close this page and login.</p>
    """)


@router.post("/verify-otp")
def verify_otp(email: str, otp: str, db: Session = Depends(get_db)):
    otp_record = db.query(OTP).filter(
        OTP.email == email,
        OTP.otp == otp
    ).first()

    if not otp_record:
        raise HTTPException(status_code=400, detail="Invalid OTP")

    if otp_record.is_used:
        raise HTTPException(status_code=400, detail="OTP already used")

    if otp_record.expiry_time is None or otp_record.expiry_time < datetime.utcnow():
        raise HTTPException(status_code=400, detail="OTP expired")

    otp_record.is_used = True
    db.commit()

    return {"message": "OTP verified successfully"}


@router.post("/reset-password")
def reset_password(data: ResetPasswordRequest, db: Session = Depends(get_db)):
    if data.new_password != data.confirm_password:
        raise HTTPException(status_code=400, detail="Passwords do not match")

    otp_record = db.query(OTP).filter(
        OTP.email == data.email,
        OTP.is_used == True
    ).first()

    if not otp_record:
        raise HTTPException(
            status_code=400,
            detail="You must verify OTP before resetting password"
        )

    user = db.query(User).filter(User.email == data.email).first()

    if not user:
        raise HTTPException(status_code=400, detail="User not found")

    user.password = hash_password(data.new_password)
    db.commit()

    return {"message": "Password reset successful"}


# ✅ RESEND OTP
@router.post("/resend-otp")
def resend_otp(email: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    old_otps = db.query(OTP).filter(
        OTP.email == email,
        OTP.is_used == False
    ).all()

    for otp in old_otps:
        otp.is_used = True

    otp_code = generate_otp()

    new_otp = OTP(
        email=email,
        otp=otp_code,
        expiry_time=datetime.utcnow() + timedelta(minutes=5),
        is_used=False
    )

    db.add(new_otp)
    db.commit()

    print("New OTP:", otp_code)

    return {"message": "OTP resent successfully"}


@router.get("/protected", include_in_schema=False)
def protected_route(current_user: str = Depends(get_current_user)):
    return {"message": f"Hello {current_user}, you are authorized!"}


# @router.post("/refresh-token")
# def refresh_token(request: Request, response: Response):
#     refresh_token = request.cookies.get("refresh_token")

#     if not refresh_token:
#         raise HTTPException(status_code=401, detail="No refresh token")

#     try:
#         payload = jwt.decode(refresh_token, SECRET_KEY, algorithms=[ALGORITHM])
#         email = payload.get("sub")

#         if email is None:
#             raise HTTPException(status_code=401, detail="Invalid refresh token")

#         new_access_token = create_access_token({"sub": email})

#         response.set_cookie(
#             key="access_token",
#             value=new_access_token,
#             httponly=True,
#             secure=False,
#             samesite="lax"
#         )

#         return {"message": "Access token refreshed"}

#     except JWTError:
#         raise HTTPException(status_code=401, detail="Invalid refresh token")

@router.post("/refresh-token")
def refresh_token(request: Request, response: Response):
    # ✅ CHANGE: Read from new cookie name
    refresh_token = request.cookies.get("iwf_user_refresh_token")  # ← Changed from "refresh_token"

    if not refresh_token:
        raise HTTPException(status_code=401, detail="No refresh token")

    try:
        payload = jwt.decode(refresh_token, SECRET_KEY, algorithms=[ALGORITHM])
        email = payload.get("sub")

        if email is None:
            raise HTTPException(status_code=401, detail="Invalid refresh token")

        new_access_token = create_access_token({"sub": email})

        # ✅ CHANGE: Set new cookie name
        response.set_cookie(
            key="iwf_user_access_token",  # ← Changed from "access_token"
            value=new_access_token,
            httponly=True,
            secure=False,
            samesite="lax",
            max_age=ACCESS_TOKEN_EXPIRE_MINUTES * 60,
            path="/"
        )

        return {
            "message": "Access token refreshed",
            "access_token": new_access_token
        }

    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid refresh token")


# @router.post("/logout")
# def logout(
#     response: Response,
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     current_user.is_online = False
#     db.commit()

#     response.delete_cookie("access_token")
#     response.delete_cookie("refresh_token")

#     return {"message": "Logged out successfully"}
# @router.post("/logout")
# def logout(
#     response: Response,
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     current_user.is_online = False
#     db.commit()

#     # ✅ This deletes the cookies (tokens) from the browser
#     response.delete_cookie("access_token")
#     response.delete_cookie("refresh_token")

#     return {"message": "Logged out successfully"}
@router.post("/logout")
def logout(
    response: Response,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    current_user.is_online = False
    db.commit()

    # ✅ CHANGE: Delete new cookie names
    response.delete_cookie("iwf_user_access_token", path="/")   # ← Changed from "access_token"
    response.delete_cookie("iwf_user_refresh_token", path="/")  # ← Changed from "refresh_token"

    return {"message": "Logged out successfully"}

@router.post("/change-password")
def change_password(
    data: ChangePasswordRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # ✅ check old password
    if not verify_password(data.old_password, current_user.password):
        raise HTTPException(status_code=400, detail="Old password is incorrect")

    # ✅ check new & confirm match
    if data.new_password != data.confirm_password:
        raise HTTPException(status_code=400, detail="Passwords do not match")

    # ✅ update password
    current_user.password = hash_password(data.new_password)
    db.commit()

    return {"message": "Password changed successfully"}


def require_roles(allowed_roles: list):
    def role_checker(current_user = Depends(get_current_user)):
        if current_user.role not in allowed_roles:
            raise HTTPException(status_code=403, detail="Not authorized")
        return current_user
    return role_checker


def check_permission(module_name: str):
    def permission_checker(
        current_user = Depends(get_current_user),
        db: Session = Depends(get_db)
    ):
        module = db.query(Module).filter(Module.name == module_name).first()

        if not module:
            raise HTTPException(status_code=404, detail="Module not found")

        permission = db.query(RolePermission).filter(
            RolePermission.role == current_user.role,
            RolePermission.module_id == module.id
        ).first()

        if not permission or not permission.is_enabled:
            raise HTTPException(status_code=403, detail="Access denied")

        return current_user

    return permission_checker


@router.post("/forgot-password")
def forgot_password(email: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == email).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    reset_token = str(uuid.uuid4())
    user.invite_token = reset_token
    db.commit()

    # reset_link = f"http://127.0.0.1:8000/set-password?token={reset_token}"
    reset_link = f"{FRONTEND_URL}/set-password?token={reset_token}"

    send_email(
        to_email=user.email,
        subject="Reset Your Password",
        body=f"Click this link to reset password:\n\n{reset_link}"
    )

    return {"message": "Password reset link sent to email"}






# @router.post("/login")
# def login(data: LoginRequest, request: Request, response: Response, db: Session = Depends(get_db)):
#     user = db.query(User).filter(User.email == data.email).first()

#     if not user:
#         raise HTTPException(status_code=400, detail="User not found")

#     if not user.password:
#         raise HTTPException(status_code=400, detail="Password not set. Check email invite.")

#     if not verify_password(data.password, user.password):
#         raise HTTPException(status_code=400, detail="Invalid password")
    
#     user.last_login_at = datetime.utcnow()
#     user.is_online = True
#     db.commit()

#     # Initialize variable
#     is_new_device = False
    
#     # ✅ RECORD LOGIN HISTORY
#     try:
#         client_info = get_client_info(request)
#         login_record = LoginHistory(
#             user_id=user.id,
#             login_time=datetime.now(),
#             ip_address=client_info["ip_address"],
#             device_type=client_info["device_type"],
#             browser=client_info["browser"],
#             operating_system=client_info["operating_system"],
#             login_status="success",
#         )
#         db.add(login_record)
#         db.commit()
        
#         print("=" * 50)
#         print(f"✅ Login recorded for user: {user.email}")
#         print(f"   Device: {client_info['device_type']}")
#         print(f"   Browser: {client_info['browser']}")
#         print(f"   OS: {client_info['operating_system']}")
#         print(f"   IP: {client_info['ip_address']}")
#         print(f"   Login Alerts Enabled: {user.login_alerts}")
#         print("=" * 50)
        
#         # ✅ SEND LOGIN ALERT EMAIL (if enabled)
#         if user.login_alerts:
#             print("📧 Login alerts are ENABLED, checking device...")
            
#             # Check if this is a new device
#             previous_login = db.query(LoginHistory).filter(
#                 LoginHistory.user_id == user.id,
#                 LoginHistory.id != login_record.id
#             ).order_by(LoginHistory.login_time.desc()).first()
            
#             if previous_login:
#                 print(f"   Previous device: {previous_login.device_type}")
#                 print(f"   Previous browser: {previous_login.browser}")
#                 print(f"   Previous OS: {previous_login.operating_system}")
                
#                 if (previous_login.device_type != client_info['device_type'] or
#                     previous_login.browser != client_info['browser'] or
#                     previous_login.operating_system != client_info['operating_system']):
#                     is_new_device = True
#                     print("   ✅ This IS a NEW device!")
#                 else:
#                     is_new_device = False
#                     print("   ❌ This is the SAME device (no email will be sent)")
#             else:
#                 is_new_device = True
#                 print("   ✅ First login ever - NEW device!")
            
#             # Only send email if it's a new device
#             if is_new_device:
#                 print("📧 SENDING LOGIN ALERT EMAIL...")
#                 import secrets
#                 restriction_token = secrets.token_urlsafe(32)
                
#                 email_body = f"""
#                 <!DOCTYPE html>
#                 <html>
#                 <head>
#                     <style>
#                         body {{ font-family: Arial, sans-serif; }}
#                         .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
#                         .header {{ background: linear-gradient(135deg, #dc2626, #ef4444); color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }}
#                         .content {{ padding: 20px; border: 1px solid #e0e0e0; border-top: none; border-radius: 0 0 10px 10px; }}
#                         .device-details {{ background: #f3f4f6; padding: 15px; border-radius: 8px; margin: 15px 0; }}
#                         .restrict-btn {{ display: inline-block; background: #dc2626; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; margin: 10px 0; }}
#                         .restrict-btn:hover {{ background: #b91c1c; }}
#                         .footer {{ text-align: center; padding: 20px; color: #666; font-size: 12px; }}
#                     </style>
#                 </head>
#                 <body>
#                     <div class="container">
#                         <div class="header">
#                             <h2>⚠️ Security Alert: New Login Detected</h2>
#                         </div>
#                         <div class="content">
#                             <p>Hello <strong>{user.full_name or user.email}</strong>,</p>
                            
#                             <p>Someone just logged into your account from a new device.</p>
                            
#                             <div class="device-details">
#                                 <h3>📍 Login Details:</h3>
#                                 <p><strong>Time:</strong> {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}</p>
#                                 <p><strong>Device:</strong> {client_info['device_type']}</p>
#                                 <p><strong>Browser:</strong> {client_info['browser']}</p>
#                                 <p><strong>Operating System:</strong> {client_info['operating_system']}</p>
#                                 <p><strong>IP Address:</strong> {client_info['ip_address']}</p>
#                             </div>
                            
#                             <div style="text-align: center;">
#                                 <a href="http://localhost:5173/restrict-device?token={restriction_token}&device={client_info['device_type']}" class="restrict-btn">
#                                     🚫 Restrict This Device
#                                 </a>
#                             </div>
                            
#                             <p style="margin-top: 20px;">
#                                 If it was not you, Kindly use Restrict the device button and change your password for security purpose..!
#                             </p>
                            
#                             <hr style="margin: 20px 0;">
                            
#                             <p style="color: #9ca3af; font-size: 12px;">
#                                 This is an automated message from Support Hub. If you didn't request this, please change your password immediately.
#                             </p>
#                         </div>
#                     </div>
#                 </body>
#                 </html>
#                 """
                
#                 send_email(
#                     to_email=user.email,
#                     subject="⚠️ Security Alert: Someone logged into your account",
#                     body=email_body
#                 )
#                 print(f"✅ Login alert email sent to {user.email}")
#             else:
#                 print(f"📧 NOT sending email - Same device login")
#         else:
#             print(f"📧 Login alerts DISABLED for {user.email} - no email sent")
            
#     except Exception as e:
#         print(f"❌ ERROR in login history/alert: {str(e)}")
#         import traceback
#         traceback.print_exc()

#     access_token = create_access_token({"sub": user.email})
#     refresh_token = create_refresh_token({"sub": user.email, "role": user.role})

#     response.set_cookie(
#         key="access_token",
#         value=access_token,
#         httponly=True,
#         secure=False,
#         samesite="lax",
#         max_age=900,
#         path="/"
#     )

#     response.set_cookie(
#         key="refresh_token",
#         value=refresh_token,
#         httponly=True,
#         secure=False,
#         samesite="lax",
#         max_age=900,
#         path="/"
#     )
    
#     return {
#         "message": "Login successful",
#         "user": {
#             "id": user.id,
#             "full_name": user.full_name,
#             "email": user.email,
#             "role": user.role,
#             "department": user.department
#         },
#         "is_new_device": is_new_device
#     }