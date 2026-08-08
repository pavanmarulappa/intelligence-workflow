from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from fastapi_app.core.database import get_db
from fastapi_app.models.role_permission import RolePermission
from fastapi_app.models.module import Module

router = APIRouter(tags=["Role Permissions"])

@router.put("/role-permission/update")
def update_permission(role: str, module_name: str, is_enabled: bool, db: Session = Depends(get_db)):

    module = db.query(Module).filter(Module.name == module_name).first()

    if not module:
        raise HTTPException(status_code=404, detail="Module not found")

    permission = db.query(RolePermission).filter(
        RolePermission.role == role,
        RolePermission.module_id == module.id
    ).first()

    if not permission:
        raise HTTPException(status_code=404, detail="Permission not found")

    permission.is_enabled = is_enabled
    db.commit()

    return {"message": "Permission updated successfully"}