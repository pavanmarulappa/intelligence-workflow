from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from fastapi_app.core.database import get_db
from fastapi_app.models.orchestration import OrchestrationLog

router = APIRouter(prefix="/admin/orchestration", tags=["Orchestration"])

@router.get("/logs")
def get_logs(db: Session = Depends(get_db)):
    return db.query(OrchestrationLog)\
        .order_by(OrchestrationLog.id.desc())\
        .all()

@router.get("/stats")
def get_stats(db: Session = Depends(get_db)):
    running = db.query(OrchestrationLog).filter(OrchestrationLog.status == "running").count()
    completed = db.query(OrchestrationLog).filter(OrchestrationLog.status == "completed").count()
    failed = db.query(OrchestrationLog).filter(OrchestrationLog.status == "failed").count()

    return {
        "running": running,
        "completed": completed,
        "failed": failed
    }