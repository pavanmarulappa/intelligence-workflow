from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from fastapi_app.core.database import get_db
from fastapi_app.models.user import User
import re
import uuid
from datetime import datetime, timedelta
from pydantic import BaseModel
from typing import List, Optional
from fastapi_app.routes.auth import send_email
from fastapi.responses import HTMLResponse
from fastapi import Request
from fastapi.templating import Jinja2Templates
from fastapi_app.routes.auth import get_current_user
from fastapi.responses import StreamingResponse
from openpyxl import Workbook
from openpyxl.styles import Font
from fastapi_app.routes.auth import send_email, require_roles
from fastapi_app.models.module import Module
from fastapi_app.models.role_permission import RolePermission
import io
import os
import bcrypt
from dotenv import load_dotenv

load_dotenv()

router = APIRouter()

templates = Jinja2Templates(directory="fastapi_app/templates")

# ==================== CONFIGURATION FROM ENV ====================
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:3000")
BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:8000")

# ==================== SCHEMAS ====================
class SingleUserCreateRequest(BaseModel):
    full_name: str
    email: str
    department: str
    project: str
    role: str
    level: str
    contact: Optional[str] = None
    image: Optional[str] = None

class BulkUserCreateRequest(BaseModel):
    emails: List[str]
    department: str
    role: str

class SetPasswordRequest(BaseModel):
    token: str
    new_password: str

class UserUpdateRequest(BaseModel):
    full_name: Optional[str] = None
    email: Optional[str] = None
    department: Optional[str] = None
    project: Optional[str] = None
    role: Optional[str] = None
    level: Optional[str] = None
    contact: Optional[str] = None
    is_active: Optional[bool] = None
    image: Optional[str] = None

# ==================== HELPER FUNCTIONS ====================
def is_valid_email(email: str):
    return re.match(r"[^@]+@[^@]+\.[^@]+", email)

def get_set_password_url(token: str) -> str:
    """Generate set password URL from environment"""
    return f"{FRONTEND_URL}/set-password?token={token}"

# ==================== ENDPOINTS ====================

# 1. CREATE USER (Single)
@router.post("/users/create")
def create_user(
    data: SingleUserCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role.lower() != "super_admin":
        raise HTTPException(
            status_code=403,
            detail="Only Super Admin can create users"
        )

    existing = db.query(User).filter(
        User.email == data.email
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Email already exists"
        )

    token = str(uuid.uuid4())
    set_password_url = get_set_password_url(token)

    user = User(
        full_name=data.full_name,
        email=data.email,
        department=data.department,
        project=data.project,
        role=data.role,
        level=data.level,
        contact=data.contact,
        image=data.image,
        profile_picture=data.image,
        is_active=True,
        invite_token=token,
        token_expiry=datetime.utcnow() + timedelta(hours=24)
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    # Send email with dynamic URL
    send_email(
        to_email=user.email,
        subject="Set Your Password",
        body=f"""
Welcome {user.full_name},

Your account has been created.

Click below to set your password:

{set_password_url}
"""
    )

    return {
        "message": "User created successfully",
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "department": user.department,
            "project": user.project,
            "role": user.role,
            "level": user.level,
            "contact": user.contact
        }
    }

# 2. CREATE USERS (Bulk)
@router.post("/users/bulk")
def create_users_bulk(
    data: BulkUserCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role.lower() != "super_admin":
        raise HTTPException(
            status_code=403,
            detail="Only Super Admin can create users"
        )

    emails = data.emails
    department = data.department
    role = data.role

    created = []
    failed = []

    # Check duplicate emails in same request
    if len(emails) != len(set(emails)):
        raise HTTPException(status_code=400, detail="Duplicate emails in request")

    for email in emails:
        # Validate email format
        if not is_valid_email(email):
            failed.append({
                "email": email,
                "reason": "Invalid email format"
            })
            continue

        # Check DB duplicate
        existing = db.query(User).filter(User.email == email).first()
        if existing:
            failed.append({
                "email": email,
                "reason": "Already exists"
            })
            continue

        # Generate token
        token = str(uuid.uuid4())
        set_password_url = get_set_password_url(token)
        
        user = User(
            email=email,
            department=department,
            role=role,
            invite_token=token,
            token_expiry=datetime.utcnow() + timedelta(hours=24),
            is_active=True
        )

        db.add(user)
        db.commit()
        db.refresh(user)

        send_email(
            to_email=email,
            subject="Set your password",
            body=f"Welcome!\nClick here to set your password:\n{set_password_url}"
        )

        created.append(email)

    return {
        "created": created,
        "failed": failed
    }

# 3. GET ALL USERS
@router.get("/users")
def get_users(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    skip: int = 0,
    limit: int = 100,
    search: Optional[str] = None,
    role: Optional[str] = None,
    department: Optional[str] = None
):
    # Only super_admin can see all users
    if current_user.role.lower() != "super_admin":
        raise HTTPException(
            status_code=403,
            detail="Only Super Admin can view all users"
        )

    query = db.query(User)

    # Apply filters
    if search:
        query = query.filter(
            (User.full_name.ilike(f"%{search}%")) |
            (User.email.ilike(f"%{search}%"))
        )
    
    if role:
        query = query.filter(User.role == role)
    
    if department:
        query = query.filter(User.department == department)

    total = query.count()
    users = query.offset(skip).limit(limit).all()

    result = []
    for user in users:
        result.append({
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "department": user.department,
            "project": user.project,
            "role": user.role,
            "level": user.level,
            "contact": user.contact,
            "is_active": user.is_active,
            "is_online": user.is_online,
            "last_login_at": user.last_login_at,
            "created_at": user.created_at,
            "image": user.image, 
            "profile_picture": user.profile_picture
        })

    return {
        "users": result,
        "total": total,
        "skip": skip,
        "limit": limit
    }

# 4. GET SINGLE USER
@router.get("/users/{user_id}")
def get_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role.lower() != "super_admin" and current_user.id != user_id:
        raise HTTPException(
            status_code=403,
            detail="You can only view your own profile"
        )

    user = db.query(User).filter(User.id == user_id).first()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    return {
        "id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "department": user.department,
        "project": user.project,
        "role": user.role,
        "level": user.level,
        "contact": user.contact,
        "is_active": user.is_active,
        "is_online": user.is_online,
        "image": user.image,
        "profile_picture": user.profile_picture,
        "last_login_at": user.last_login_at,
        "created_at": user.created_at,
        "notif_email": user.notif_email,
        "notif_push": user.notif_push,
        "notif_ticket": user.notif_ticket,
        "notif_weekly": user.notif_weekly,
        "notif_mention": user.notif_mention,
        "login_alerts": user.login_alerts
    }

# 5. UPDATE USER
@router.put("/users/{user_id}")
def update_user(
    user_id: int,
    data: UserUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Check permission
    if (
        current_user.role.lower() != "super_admin"
        and current_user.id != user_id
    ):
        raise HTTPException(
            status_code=403,
            detail="You can only update your own profile"
        )

    user = db.query(User).filter(
        User.id == user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    # Check duplicate email
    if data.email and data.email != user.email:
        existing = db.query(User).filter(
            User.email == data.email
        ).first()

        if existing:
            raise HTTPException(
                status_code=400,
                detail="Email already exists"
            )

        user.email = data.email

    # Update fields
    if data.full_name is not None:
        user.full_name = data.full_name

    if data.department is not None:
        user.department = data.department

    if data.project is not None:
        user.project = data.project

    if data.role is not None:
        if current_user.role.lower() != "super_admin":
            raise HTTPException(
                status_code=403,
                detail="Only Super Admin can change user roles"
            )

        user.role = data.role

    if data.level is not None:
        user.level = data.level

    if data.contact is not None:
        user.contact = data.contact

    if data.image is not None:
        user.image = data.image
        user.profile_picture = data.image    

    if data.is_active is not None:
        if current_user.role.lower() != "super_admin":
            raise HTTPException(
                status_code=403,
                detail="Only Super Admin can change user active status"
            )

        user.is_active = data.is_active

    user.updated_at = datetime.utcnow()

    db.commit()
    db.refresh(user)

    return {
        "message": "User updated successfully",
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "department": user.department,
            "project": user.project,
            "role": user.role,
            "level": user.level,
            "contact": user.contact,
            "is_active": user.is_active
        }
    }
# 6. DELETE USER
@router.delete("/users/{user_id}")
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role.lower() != "super_admin":
        raise HTTPException(
            status_code=403,
            detail="Only Super Admin can delete users"
        )

    if current_user.id == user_id:
        raise HTTPException(
            status_code=400,
            detail="You cannot delete your own account"
        )

    user = db.query(User).filter(User.id == user_id).first()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Delete related records
    from fastapi_app.models.ticket import TicketAssignment, TicketComment
    from fastapi_app.models.user_activity_log import UserActivityLog
    from fastapi_app.models.team_member import TeamMember
    
    # Remove from teams
    db.query(TeamMember).filter(TeamMember.user_id == user_id).delete()
    
    # Remove ticket assignments
    db.query(TicketAssignment).filter(TicketAssignment.user_id == user_id).delete()
    
    # Remove comments
    db.query(TicketComment).filter(TicketComment.user_id == user_id).delete()
    
    # Remove activity logs
    db.query(UserActivityLog).filter(UserActivityLog.user_id == user_id).delete()
    
    # Delete the user
    db.delete(user)
    db.commit()

    return {"message": "User deleted successfully"}

# 7. SET PASSWORD PAGE
@router.get("/set-password", response_class=HTMLResponse, include_in_schema=False)
def set_password_page(request: Request, token: str):
    return templates.TemplateResponse("set_password.html", {"request": request, "token": token})

# 8. SET PASSWORD
@router.post("/set-password")
def set_password(data: SetPasswordRequest, db: Session = Depends(get_db)):
    token = data.token
    new_password = data.new_password

    user = db.query(User).filter(User.invite_token == token).first()

    if not user:
        raise HTTPException(status_code=400, detail="Invalid token")

    if user.token_expiry < datetime.utcnow():
        raise HTTPException(status_code=400, detail="Token expired")

    if user.password:
        raise HTTPException(status_code=400, detail="Password already set")

    hashed = bcrypt.hashpw(new_password.encode(), bcrypt.gensalt())
    user.password = hashed.decode()
    user.invite_token = None
    user.token_expiry = None

    db.commit()

    return {"message": "Password set successfully"}

# 9. RESEND INVITE
@router.post("/users/resend-invite")
def resend_invite(
    email: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role.lower() != "super_admin":
        raise HTTPException(
            status_code=403,
            detail="Only Super Admin can resend invites"
        )

    user = db.query(User).filter(User.email == email).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if user.password:
        raise HTTPException(status_code=400, detail="User already has a password set")

    token = str(uuid.uuid4())
    user.invite_token = token
    user.token_expiry = datetime.utcnow() + timedelta(hours=24)
    db.commit()

    set_password_url = get_set_password_url(token)

    send_email(
        to_email=email,
        subject="Resend: Set your password",
        body=f"Click here to set your password:\n{set_password_url}"
    )

    return {"message": "Invite resent successfully"}

# 10. USER COUNTS
@router.get("/count")
def total_users(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role.lower() != "super_admin":
        raise HTTPException(
            status_code=403,
            detail="Only Super Admin can view user counts"
        )
    count = db.query(User).count()
    return {"total_users": count}

@router.get("/count/active")
def active_users(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role.lower() != "super_admin":
        raise HTTPException(
            status_code=403,
            detail="Only Super Admin can view user counts"
        )
    count = db.query(User).filter(User.is_active == True).count()
    return {"active_users": count}

@router.get("/count/role/{role}")
def users_by_role(
    role: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role.lower() != "super_admin":
        raise HTTPException(
            status_code=403,
            detail="Only Super Admin can view user counts"
        )
    count = db.query(User).filter(User.role == role).count()
    return {f"{role}_users": count}

# 11. EXPORT USERS
@router.get("/export")
def export_users(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role.lower() not in ["super_admin", "admin"]:
        raise HTTPException(
            status_code=403,
            detail="Only Admins can export users"
        )
    
    users = db.query(User).all()

    wb = Workbook()
    ws = wb.active
    ws.title = "Users Report"

    # Header row
    ws.append([
        "User ID",
        "Full Name",
        "Email",
        "Department",
        "Project",
        "Role",
        "Level",
        "Contact",
        "Active Status",
        "Created Date",
        "Last Login Date"
    ])

    # Make header bold
    for cell in ws[1]:
        cell.font = Font(bold=True)

    # Data rows
    for u in users:
        ws.append([
            u.id,
            u.full_name or "N/A",
            u.email,
            u.department or "N/A",
            u.project or "N/A",
            u.role.capitalize() if u.role else "N/A",
            u.level or "N/A",
            u.contact or "N/A",
            "Active" if u.is_active else "Inactive",
            u.created_at.strftime("%Y-%m-%d %H:%M") if u.created_at else "N/A",
            u.last_login_at.strftime("%Y-%m-%d %H:%M") if u.last_login_at else "Never Logged In"
        ])

    # Save to memory
    stream = io.BytesIO()
    wb.save(stream)
    stream.seek(0)

    return StreamingResponse(
        stream,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={
            "Content-Disposition": "attachment; filename=users_report.xlsx"
        }
    )

# 12. MODULE MANAGEMENT
@router.post("/seed-modules")
def seed_modules(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role.lower() != "super_admin":
        raise HTTPException(
            status_code=403,
            detail="Only Super Admin can seed modules"
        )

    modules_list = [
        "My Team",
        "Task Board",
        "Workload",
        "SLA Tracking",
        "Approvals",
        "Team Reports",
        "My Tasks",
        "Assigned Tasks",
        "Task Updates",
        "My Tickets",
        "New Tickets",
        "SLA Monitor",
        "Knowledge Base",
        "Workflow Monitor",
        "Reports",
        "Analytics"
    ]

    created = []

    for name in modules_list:
        existing = db.query(Module).filter(Module.name == name).first()
        if not existing:
            new_module = Module(name=name)
            db.add(new_module)
            created.append(name)

    db.commit()

    return {
        "message": "Modules seeded",
        "created": created
    }

# 13. ROLE PERMISSIONS
@router.post("/seed-role-permissions")
def seed_role_permissions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role.lower() != "super_admin":
        raise HTTPException(
            status_code=403,
            detail="Only Super Admin can seed permissions"
        )

    roles = ["team_leader", "developer", "business_user", "support_agent", "viewer"]
    modules = db.query(Module).all()

    created = []

    for role in roles:
        for module in modules:
            existing = db.query(RolePermission).filter(
                RolePermission.role == role,
                RolePermission.module_id == module.id
            ).first()

            if not existing:
                permission = RolePermission(
                    role=role,
                    module_id=module.id,
                    is_enabled=True
                )
                db.add(permission)
                created.append({
                    "role": role,
                    "module": module.name
                })

    db.commit()

    return {
        "message": "Role permissions seeded",
        "count": len(created)
    }

@router.get("/role-permissions/{role}")
def get_role_permissions(
    role: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role.lower() != "super_admin":
        raise HTTPException(
            status_code=403,
            detail="Only Super Admin can view permissions"
        )

    permissions = db.query(RolePermission).filter(
        RolePermission.role == role
    ).all()

    result = []

    for p in permissions:
        module = db.query(Module).filter(Module.id == p.module_id).first()
        if module:
            result.append({
                "module_id": module.id,
                "module_name": module.name,
                "is_enabled": p.is_enabled
            })

    return {
        "role": role,
        "permissions": result
    }

@router.put("/role-permissions/update")
def update_permission(
    role: str,
    module_id: int,
    is_enabled: bool,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role.lower() != "super_admin":
        raise HTTPException(
            status_code=403,
            detail="Only Super Admin can update permissions"
        )

    permission = db.query(RolePermission).filter(
        RolePermission.role == role,
        RolePermission.module_id == module_id
    ).first()

    if not permission:
        raise HTTPException(status_code=404, detail="Permission not found")

    permission.is_enabled = is_enabled
    db.commit()

    return {
        "message": "Permission updated successfully",
        "role": role,
        "module_id": module_id,
        "is_enabled": is_enabled
    }