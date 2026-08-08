#fastapi_app/superadmin.py
import sys
import os

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi_app.core.database import SessionLocal
from fastapi_app.models.user import User
from fastapi_app.routes.auth import hash_password
from fastapi_app.core.database import Base, engine

# import ALL models
import fastapi_app.models.user
import fastapi_app.models.otp
import fastapi_app.models.ticket
import fastapi_app.models.product
import fastapi_app.models.user_notification
import fastapi_app.models.admin_notification
import fastapi_app.models.orchestration
import fastapi_app.models.workflow
import fastapi_app.models.workflow_execution_log
import fastapi_app.models.user_activity_log
import fastapi_app.models.ticket_history
import fastapi_app.models.ai_insights

Base.metadata.create_all(bind=engine)

def create_super_admin():
    db = SessionLocal()

    email = input("Enter email: ")
    password = input("Enter password: ")

    # check if user exists
    existing_user = db.query(User).filter(User.email == email).first()

    if existing_user:
        print("User already exists")
        return

    hashed_pwd = hash_password(password)

    new_user = User(
        email=email,
        password=hashed_pwd,
        role="super_admin"
    )

    db.add(new_user)
    db.commit()

    print("Super admin created successfully")

if __name__ == "__main__":
    create_super_admin()