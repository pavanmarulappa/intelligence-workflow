from sqlalchemy import Column, Integer, String, Boolean, Float, DateTime
from datetime import datetime
from fastapi_app.core.database import Base


# ✅ AI SETTINGS TABLE
class AISettings(Base):
    __tablename__ = "ai_settings"

    id = Column(Integer, primary_key=True, index=True)

    ai_enabled = Column(Boolean, default=True)

    auto_assignment = Column(Boolean, default=True)

    learning_enabled = Column(Boolean, default=True)

    priority_based_routing = Column(Boolean, default=True)

    confidence_threshold = Column(Float, default=80)

    created_at = Column(DateTime, default=datetime.utcnow)


# ✅ PRIORITY ROUTING RULES
class AIRoutingRule(Base):
    __tablename__ = "ai_routing_rules"

    id = Column(Integer, primary_key=True, index=True)

    priority = Column(String(50))  # Critical / High / Medium / Low

    auto_assign = Column(Boolean, default=True)

    sla_hours = Column(Integer)

    queue_type = Column(String(100))

    created_at = Column(DateTime, default=datetime.utcnow)


# ✅ AI ASSIGNMENT LOGS
class AIAssignmentLog(Base):
    __tablename__ = "ai_assignment_logs"

    id = Column(Integer, primary_key=True, index=True)

    ticket_category = Column(String(100))

    assigned_agent = Column(String(255))

    confidence_score = Column(Float)

    reason = Column(String(500))

    created_at = Column(DateTime, default=datetime.utcnow)