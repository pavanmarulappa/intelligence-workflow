from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from fastapi_app.core.database import get_db
from fastapi_app.models.user_activity_log import UserActivityLog
from fastapi_app.routes.auth import get_current_user, check_permission

router = APIRouter(prefix="/activities", tags=["Activities"])

@router.get("/recent")
def get_recent_activities(
    db: Session = Depends(get_db),
    #user = Depends(check_permission("Reports"))
):
    return db.query(UserActivityLog)\
        .order_by(UserActivityLog.created_at.desc())\
        .limit(10)\
        .all()