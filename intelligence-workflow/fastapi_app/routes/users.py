# from fastapi import APIRouter, Depends, HTTPException
# from sqlalchemy.orm import Session
# from fastapi_app.core.database import get_db
# from fastapi_app.models.user import User
# from fastapi_app.routes.auth import hash_password
# from fastapi import File, UploadFile
# import os
# import shutil
# from fastapi_app.routes.auth import get_current_user
# from datetime import datetime
# from pydantic import BaseModel
# from typing import Optional

# router = APIRouter(tags=["Users"])

# # Schema for password change
# class PasswordChangeSchema(BaseModel):
#     current_password: str
#     new_password: str

# # Schema for security settings
# class SecuritySettingsSchema(BaseModel):
#     login_alerts: Optional[bool] = None
#     login_history: Optional[bool] = None


# # ==================== SECURITY SETTINGS ENDPOINTS ====================

# @router.get("/users/{user_id}/security-settings")
# def get_security_settings(
#     user_id: int,
#     db: Session = Depends(get_db),
#     current_user: User = Depends(get_current_user)
# ):
#     """Get user's security settings"""
#     if current_user.id != user_id:
#         raise HTTPException(status_code=403, detail="Access denied")
    
#     return {
#         "login_alerts": getattr(current_user, 'login_alerts', False),
#         "login_history": getattr(current_user, 'login_history', False),
#     }


# @router.put("/users/{user_id}/security-settings")
# def update_security_settings(
#     user_id: int,
#     settings: SecuritySettingsSchema,
#     db: Session = Depends(get_db),
#     current_user: User = Depends(get_current_user)
# ):
#     """Update user's security settings"""
#     if current_user.id != user_id:
#         raise HTTPException(status_code=403, detail="Access denied")
    
#     if settings.login_alerts is not None:
#         current_user.login_alerts = settings.login_alerts
#     if settings.login_history is not None:
#         current_user.login_history = settings.login_history
    
#     db.commit()
#     db.refresh(current_user)
    
#     return {
#         "message": "Security settings updated successfully",
#         "settings": {
#             "login_alerts": current_user.login_alerts,
#             "login_history": current_user.login_history,
#         }
#     }


# # ==================== CHANGE PASSWORD ENDPOINT ====================

# @router.put("/users/change-password")
# def change_password(
#     password_data: PasswordChangeSchema,
#     db: Session = Depends(get_db),
#     current_user: User = Depends(get_current_user)
# ):
#     """Change user's password"""
    
#     # Import verify_password from auth
#     from fastapi_app.routes.auth import verify_password
    
#     # Verify current password
#     if not verify_password(password_data.current_password, current_user.password):
#         raise HTTPException(status_code=400, detail="Current password is incorrect")
    
#     # Validate new password strength
#     new_password = password_data.new_password
#     if len(new_password) < 8:
#         raise HTTPException(status_code=400, detail="Password must be at least 8 characters")
#     if not any(char.isdigit() for char in new_password):
#         raise HTTPException(status_code=400, detail="Password must contain at least one number")
#     if not any(char in "!@#$%^&*" for char in new_password):
#         raise HTTPException(status_code=400, detail="Password must contain at least one special character")
    
#     # Hash and update new password
#     current_user.password = hash_password(new_password)
#     db.commit()
    
#     return {"message": "Password changed successfully"}


# # ==================== DELETE ACCOUNT ENDPOINT ====================

# @router.delete("/users/{user_id}/delete-account")
# def delete_account(
#     user_id: int,
#     db: Session = Depends(get_db),
#     current_user: User = Depends(get_current_user)
# ):
#     """Soft delete user account (set is_active to False)"""
#     if current_user.id != user_id:
#         raise HTTPException(status_code=403, detail="Access denied")
    
#     # Soft delete - set is_active to False
#     current_user.is_active = False
#     db.commit()
    
#     return {"message": "Account deleted successfully"}


# # ==================== LOGIN HISTORY (Record login) ====================

# @router.post("/users/record-login")
# def record_login(
#     db: Session = Depends(get_db),
#     current_user: User = Depends(get_current_user)
# ):
#     """Record user login time"""
#     current_user.last_login_at = datetime.utcnow()
#     db.commit()
#     return {"message": "Login recorded", "last_login": current_user.last_login_at}


# # ==================== YOUR EXISTING ENDPOINTS BELOW ====================

# @router.put("/users/profile")
# def update_user_profile(
#     full_name: str = None,
#     email: str = None,
#     department: str = None,
#     role: str = None,
#     contact: str = None,
#     db: Session = Depends(get_db),
#     current_user: User = Depends(get_current_user)
# ):
#     # Update user fields
#     if full_name:
#         current_user.full_name = full_name
#     if email:
#         current_user.email = email
#     if department:
#         current_user.department = department
#     if role:
#         current_user.role = role
#     if contact:
#         current_user.contact = contact
    
#     db.commit()
#     db.refresh(current_user)
    
#     return {"message": "Profile updated successfully", "user": current_user}


# @router.put("/users/upload-profile-pic")
# async def upload_profile_pic(
#     file: UploadFile = File(...),
#     db: Session = Depends(get_db),
#     current_user: User = Depends(get_current_user)
# ):
#     try:
#         # Create directory if it doesn't exist
#         upload_dir = "fastapi_app/profilepic_uploads"
#         os.makedirs(upload_dir, exist_ok=True)
        
#         # Generate unique filename
#         file_extension = file.filename.split(".")[-1]
#         timestamp = int(datetime.now().timestamp())
#         filename = f"profile_{current_user.id}_{timestamp}.{file_extension}"
#         file_path = os.path.join(upload_dir, filename)
        
#         # Save file
#         with open(file_path, "wb") as buffer:
#             shutil.copyfileobj(file.file, buffer)
        
#         # Update user's profile_picture
#         db_user = db.query(User).filter(User.id == current_user.id).first()
#         db_user.profile_picture = f"profilepic_uploads/{filename}"
#         db.commit()
        
#         return {
#             "success": True,
#             "message": "Profile picture uploaded successfully",
#             "profile_picture": db_user.profile_picture
#         }
    
#     except Exception as e:
#         print(f"Upload error: {str(e)}")
#         raise HTTPException(status_code=500, detail=str(e))


# @router.get("/users/{user_id}")
# def get_user(user_id: int, db: Session = Depends(get_db)):
#     user = db.query(User).filter(User.id == user_id).first()
    
#     if not user:
#         raise HTTPException(status_code=404, detail="User not found")
    
#     return {
#         "id": user.id,
#         "full_name": user.full_name,
#         "email": user.email,
#         "role": user.role,
#         "department": user.department,
#         "contact": getattr(user, 'contact', ''),
#         "profile_picture": user.profile_picture,
#         "is_active": user.is_active,
#         "last_login_at": user.last_login_at,
#     }

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from fastapi_app.core.database import get_db
from fastapi_app.models.user import User
from fastapi_app.routes.auth import hash_password, verify_password, get_current_user
from fastapi import File, UploadFile
import os
import shutil
from datetime import datetime
from pydantic import BaseModel
from typing import Optional

router = APIRouter(tags=["Users"])

# ==================== SCHEMAS ====================
class PasswordChangeSchema(BaseModel):
    current_password: str
    new_password: str

class SecuritySettingsSchema(BaseModel):
    login_alerts: Optional[bool] = None
    login_history: Optional[bool] = None


# ==================== SECURITY SETTINGS ENDPOINTS ====================
@router.get("/users/{user_id}/security-settings")
def get_security_settings(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get user's security settings"""
    if current_user.id != user_id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    return {
        "login_alerts": getattr(current_user, 'login_alerts', False),
        "login_history": getattr(current_user, 'login_history', False),
    }


@router.put("/users/{user_id}/security-settings")
def update_security_settings(
    user_id: int,
    settings: SecuritySettingsSchema,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update user's security settings"""
    if current_user.id != user_id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    if settings.login_alerts is not None:
        current_user.login_alerts = settings.login_alerts
    if settings.login_history is not None:
        current_user.login_history = settings.login_history
    
    db.commit()
    db.refresh(current_user)
    
    return {
        "message": "Security settings updated successfully",
        "settings": {
            "login_alerts": current_user.login_alerts,
            "login_history": current_user.login_history,
        }
    }


# ==================== CHANGE PASSWORD ENDPOINT ====================
@router.put("/users/change-password")
def change_password(
    password_data: PasswordChangeSchema,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Change user's password"""
    
    if not verify_password(password_data.current_password, current_user.password):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    
    new_password = password_data.new_password
    if len(new_password) < 8:
        raise HTTPException(status_code=400, detail="Password must be at least 8 characters")
    if not any(char.isdigit() for char in new_password):
        raise HTTPException(status_code=400, detail="Password must contain at least one number")
    if not any(char in "!@#$%^&*" for char in new_password):
        raise HTTPException(status_code=400, detail="Password must contain at least one special character")
    
    current_user.password = hash_password(new_password)
    db.commit()
    
    return {"message": "Password changed successfully"}


# ==================== DELETE ACCOUNT ENDPOINT ====================
@router.delete("/users/{user_id}/delete-account")
def delete_account(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Soft delete user account (set is_active to False)"""
    if current_user.id != user_id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    current_user.is_active = False
    db.commit()
    
    return {"message": "Account deleted successfully"}


# ==================== RECORD LOGIN ====================
@router.post("/users/record-login")
def record_login(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Record user login time"""
    current_user.last_login_at = datetime.utcnow()
    db.commit()
    return {"message": "Login recorded", "last_login": current_user.last_login_at}


# ==================== PROFILE UPDATE ENDPOINT ====================
@router.put("/user/profile")
def update_user_profile(
    full_name: str = None,
    email: str = None,
    department: str = None,
    role: str = None,
    contact: str = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if full_name:
        current_user.full_name = full_name
    if email:
        current_user.email = email
    if department:
        current_user.department = department
    if role:
        current_user.role = role
    if contact:
        current_user.contact = contact
    
    db.commit()
    db.refresh(current_user)
    
    return {"message": "Profile updated successfully", "user": current_user}


# ==================== UPLOAD PROFILE PICTURE ====================
@router.put("/user/upload-profile-pic")
async def upload_profile_pic(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        upload_dir = "fastapi_app/profilepic_uploads"
        os.makedirs(upload_dir, exist_ok=True)
        
        file_extension = file.filename.split(".")[-1]
        timestamp = int(datetime.now().timestamp())
        filename = f"profile_{current_user.id}_{timestamp}.{file_extension}"
        file_path = os.path.join(upload_dir, filename)
        
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        db_user = db.query(User).filter(User.id == current_user.id).first()
        db_user.profile_picture = f"profilepic_uploads/{filename}"
        db.commit()
        
        return {
            "success": True,
            "message": "Profile picture uploaded successfully",
            "profile_picture": db_user.profile_picture
        }
    
    except Exception as e:
        print(f"Upload error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


# ==================== GET USER ENDPOINT ====================
@router.get("/users/{user_id}")
def get_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {
        "id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "role": user.role,
        "department": user.department,
        "contact": getattr(user, 'contact', ''),
        "profile_picture": user.profile_picture,
        "is_active": user.is_active,
        "last_login_at": user.last_login_at,
        "created_at": user.created_at,
    }