from sqlalchemy import Column, Integer, String, Boolean, DateTime
from fastapi_app.core.database import Base
from datetime import datetime
from sqlalchemy import Text


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    email = Column(String(255), unique=True, index=True, nullable=False)

    password = Column(String(255), nullable=True)

    role = Column(String(100), default="user")

    is_online = Column(Boolean, default=False)
    image = Column(Text, nullable=True)
   
    # PROFILE FIELDS
    full_name = Column(String(255))
    department = Column(String(255))
    contact = Column(String(20), nullable=True)  # ← FROM SECOND VERSION
    profile_picture = Column(Text, nullable=True)
    level = Column(String(50), nullable=True, default="Junior")

    #  ACCOUNT FIELDS
    invite_token = Column(String(500), nullable=True)
    token_expiry = Column(DateTime, nullable=True)
    is_active = Column(Boolean, default=True)
    last_login_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    #  NOTIFICATION SETTINGS (FROM BOTH VERSIONS)
    notif_email = Column(Boolean, default=True)
    notif_push = Column(Boolean, default=True)
    notif_ticket = Column(Boolean, default=True)
    notif_weekly = Column(Boolean, default=False)
    notif_mention = Column(Boolean, default=True)

    #  SECURITY SETTINGS (FROM FIRST VERSION)
    login_alerts = Column(Boolean, default=False)   # Email when new device logs in
    login_history = Column(Boolean, default=False)  # Keep login history record

    project = Column(String(255), nullable=True)

    # for storing previous role
    previous_role = Column(String(100), nullable=True)