from sqlalchemy import Column, Integer, String, DateTime, Enum, Float
from sqlalchemy.sql import func
from fastapi_app.core.database import Base
import enum


class WorkflowStatus(str, enum.Enum):
    active = "active"
    paused = "paused"


class TriggerType(str, enum.Enum):
    manual = "manual"
    scheduled = "scheduled"
    event_based = "event_based"
    api_webhook = "api_webhook"


class Workflow(Base):
    __tablename__ = "workflows"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(255), nullable=False)

    workflow_code = Column(String(255), unique=True, nullable=False)

    status = Column(
        Enum(WorkflowStatus),
        default=WorkflowStatus.active
    )

    trigger_type = Column(
        Enum(TriggerType),
        nullable=False
    )

    owner_team = Column(String(255), nullable=True)

    execution_count = Column(Integer, default=0)

    success_rate = Column(Float, default=0)

    last_run = Column(DateTime, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )