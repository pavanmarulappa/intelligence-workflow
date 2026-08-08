from sqlalchemy import Column, Integer, String, DateTime
from datetime import datetime
from fastapi_app.core.database import Base


class OrchestrationLog(Base):
    __tablename__ = "orchestration_logs"

    id = Column(Integer, primary_key=True, index=True)

    workflow_name = Column(String(255))

    status = Column(String(50))  # running / success / failed

    progress = Column(Integer, default=0)

    started_at = Column(DateTime, default=datetime.utcnow)

    completed_at = Column(DateTime, nullable=True)

    error_message = Column(String(1000), nullable=True)