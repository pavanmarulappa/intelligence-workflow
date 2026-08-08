from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from fastapi_app.core.database import get_db
from fastapi_app.models.ai_insights import (
    AISettings,
    AIRoutingRule,
    AIAssignmentLog
)
from fastapi_app.models.ticket import Ticket  # Assuming you have a Ticket model
from datetime import datetime, timedelta
from typing import Optional
from pydantic import BaseModel

router = APIRouter(
    prefix="/admin/ai-insights",
    tags=["AI Insights"]
)

# ============ PYDANTIC MODELS ============

class AISettingsUpdate(BaseModel):
    ai_enabled: bool
    auto_assignment: bool
    learning_enabled: bool
    priority_based_routing: bool
    confidence_threshold: float

class RoutingRuleCreate(BaseModel):
    priority: str
    auto_assign: bool
    sla_hours: int
    queue_type: str

class AssignmentLogCreate(BaseModel):
    ticket_category: str
    assigned_agent: str
    confidence_score: float
    reason: str

# ============ AI SETTINGS ============

@router.get("/settings")
def get_settings(db: Session = Depends(get_db)):
    """Get AI settings"""
    settings = db.query(AISettings).first()
    
    if not settings:
        # Create default settings if none exist
        settings = AISettings(
            ai_enabled=True,
            auto_assignment=True,
            learning_enabled=True,
            priority_based_routing=True,
            confidence_threshold=50.0
        )
        db.add(settings)
        db.commit()
        db.refresh(settings)
    
    return settings


@router.put("/settings")
def update_settings(
    settings_data: AISettingsUpdate,
    db: Session = Depends(get_db)
):
    """Update AI settings"""
    settings = db.query(AISettings).first()
    
    if not settings:
        settings = AISettings()
    
    settings.ai_enabled = settings_data.ai_enabled
    settings.auto_assignment = settings_data.auto_assignment
    settings.learning_enabled = settings_data.learning_enabled
    settings.priority_based_routing = settings_data.priority_based_routing
    settings.confidence_threshold = settings_data.confidence_threshold
    
    db.add(settings)
    db.commit()
    db.refresh(settings)
    
    return {
        "message": "AI settings updated successfully",
        "data": settings
    }

# ============ ROUTING RULES ============

@router.post("/rules")
def create_rule(
    rule_data: RoutingRuleCreate,
    db: Session = Depends(get_db)
):
    """Create a routing rule"""
    rule = AIRoutingRule(
        priority=rule_data.priority,
        auto_assign=rule_data.auto_assign,
        sla_hours=rule_data.sla_hours,
        queue_type=rule_data.queue_type
    )
    
    db.add(rule)
    db.commit()
    db.refresh(rule)
    
    return {
        "message": "Routing rule created successfully",
        "data": rule
    }


@router.get("/rules")
def get_rules(db: Session = Depends(get_db)):
    """Get all routing rules"""
    rules = db.query(AIRoutingRule).all()
    
    # Return default rules if none exist
    if not rules:
        default_rules = [
            {"priority": "Critical", "auto_assign": True, "sla_hours": 1, "queue_type": "immediate"},
            {"priority": "High", "auto_assign": True, "sla_hours": 4, "queue_type": "priority"},
            {"priority": "Medium", "auto_assign": False, "sla_hours": 8, "queue_type": "standard"},
            {"priority": "Low", "auto_assign": False, "sla_hours": 24, "queue_type": "standard"},
        ]
        return default_rules
    
    return rules

# ============ AI ASSIGNMENTS ============

@router.post("/assignments")
def create_assignment(
    assignment_data: AssignmentLogCreate,
    db: Session = Depends(get_db)
):
    """Log an AI assignment"""
    assignment = AIAssignmentLog(
        ticket_category=assignment_data.ticket_category,
        assigned_agent=assignment_data.assigned_agent,
        confidence_score=assignment_data.confidence_score,
        reason=assignment_data.reason
    )
    
    db.add(assignment)
    db.commit()
    db.refresh(assignment)
    
    return {
        "message": "Assignment logged successfully",
        "data": assignment
    }


@router.get("/assignments")
def get_assignments(
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Get AI assignment logs"""
    return db.query(AIAssignmentLog)\
        .order_by(desc(AIAssignmentLog.id))\
        .limit(limit)\
        .all()

# ============ AI STATS ============

@router.get("/stats")
def get_stats(db: Session = Depends(get_db)):
    """Get AI performance statistics"""
    
    # Get today's assignments
    today = datetime.now().date()
    today_start = datetime(today.year, today.month, today.day)
    
    assignments_today = db.query(AIAssignmentLog).filter(
        AIAssignmentLog.created_at >= today_start
    ).count()
    
    # Get all assignments for confidence calculation
    all_assignments = db.query(AIAssignmentLog).all()
    
    if all_assignments:
        avg_confidence = sum(a.confidence_score for a in all_assignments) / len(all_assignments)
        avg_confidence = round(avg_confidence, 1)
    else:
        avg_confidence = 0
    
    # Calculate time saved (assuming 15 minutes saved per assignment)
    total_assignments = len(all_assignments)
    time_saved_hours = round((total_assignments * 0.25), 1)  # 15 minutes = 0.25 hours
    
    return {
        "assignments_today": assignments_today,
        "avg_confidence": avg_confidence,
        "time_saved": f"{time_saved_hours}h",
        "total_assignments": total_assignments
    }

# ============ AGENT PERFORMANCE ============

@router.get("/agent-performance")
def get_agent_performance(
    db: Session = Depends(get_db)
):
    """Get agent performance metrics"""
    
    # Get all assignments grouped by agent
    results = db.query(
        AIAssignmentLog.assigned_agent,
        func.count(AIAssignmentLog.id).label('tickets_handled')
    ).group_by(
        AIAssignmentLog.assigned_agent
    ).all()
    
    agents = []
    for result in results:
        # Calculate average confidence for this agent
        avg_conf = db.query(
            func.avg(AIAssignmentLog.confidence_score)
        ).filter(
            AIAssignmentLog.assigned_agent == result.assigned_agent
        ).scalar() or 0
        
        # Generate mock performance data (you can replace with actual data)
        agents.append({
            "name": result.assigned_agent,
            "tickets_handled": result.tickets_handled,
            "avg_confidence": round(avg_conf, 1),
            "avg_csat": round(4.5 + (avg_conf * 0.005), 1),  # Mock CSAT
            "specialization": get_agent_specialization(result.assigned_agent)
        })
    
    # Sort by tickets handled
    agents.sort(key=lambda x: x['tickets_handled'], reverse=True)
    
    return agents

def get_agent_specialization(agent_name: str):
    """Get agent specialization based on name (mock data)"""
    specializations = {
        "Sarah Johnson": "Service Delivery, API Integration",
        "Emily Rodriguez": "Account Management, Support",
        "James Wilson": "Devices & Infrastructure, Security",
        "Michael Chen": "Product Development, Troubleshooting"
    }
    return specializations.get(agent_name, "General Support")

# ============ AI ROUTING LOGIC ============

@router.get("/routing-logic")
def get_routing_logic(
    db: Session = Depends(get_db)
):
    """Get AI routing logic recommendations"""
    
    # Get all assignments to analyze patterns
    assignments = db.query(AIAssignmentLog).all()
    
    # Group by category
    categories = {}
    for assignment in assignments:
        category = assignment.ticket_category
        if category not in categories:
            categories[category] = []
        categories[category].append(assignment)
    
    result = []
    for category, logs in categories.items():
        # Find most assigned agent for this category
        agent_counts = {}
        for log in logs:
            agent = log.assigned_agent
            agent_counts[agent] = agent_counts.get(agent, 0) + 1
        
        if agent_counts:
            best_agent = max(agent_counts, key=agent_counts.get)
            confidence = round((agent_counts[best_agent] / len(logs)) * 100, 1)
        else:
            best_agent = "Unassigned"
            confidence = 0
        
        result.append({
            "category": category,
            "recommended_agent": best_agent,
            "confidence": confidence,
            "total_assignments": len(logs)
        })
    
    return result

# ============ RETRAIN MODEL ============

@router.post("/retrain")
def retrain_model(
    db: Session = Depends(get_db)
):
    """Retrain the AI model"""
    
    # This would trigger the actual ML retraining process
    # For now, just return a success message
    
    return {
        "message": "Model retraining started successfully",
        "status": "in_progress",
        "estimated_completion": "5 minutes"
    }

# ============ GET AGENT RECOMMENDATIONS ============

@router.get("/recommendations/{ticket_category}")
def get_agent_recommendation(
    ticket_category: str,
    db: Session = Depends(get_db)
):
    """Get recommended agent for a ticket category"""
    
    # Get assignments for this category
    assignments = db.query(AIAssignmentLog).filter(
        AIAssignmentLog.ticket_category == ticket_category
    ).all()
    
    if not assignments:
        return {
            "category": ticket_category,
            "recommended_agent": "General Support",
            "confidence": 0,
            "reason": "No historical data available"
        }
    
    # Find best agent
    agent_counts = {}
    for assignment in assignments:
        agent = assignment.assigned_agent
        agent_counts[agent] = agent_counts.get(agent, 0) + 1
    
    best_agent = max(agent_counts, key=agent_counts.get)
    confidence = round((agent_counts[best_agent] / len(assignments)) * 100, 1)
    
    return {
        "category": ticket_category,
        "recommended_agent": best_agent,
        "confidence": confidence,
        "reason": f"Based on {len(assignments)} historical assignments"
    }