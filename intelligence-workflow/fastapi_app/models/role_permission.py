from sqlalchemy import Column, Integer, String, Boolean, ForeignKey
from fastapi_app.core.database import Base


class RolePermission(Base):
    __tablename__ = "role_permissions"

    id = Column(Integer, primary_key=True, index=True)

    role = Column(String(100), nullable=False)   # example: admin, developer

    module_id = Column(Integer, ForeignKey("modules.id"))

    is_enabled = Column(Boolean, default=True)