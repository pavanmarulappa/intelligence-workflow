from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func, and_
from datetime import datetime, timedelta
from typing import List, Dict, Any
from fastapi_app.core.database import get_db
from fastapi_app.models.ticket import Ticket
from fastapi_app.models.user import User
from fastapi_app.routes.auth import get_current_user

router = APIRouter(prefix="/sla", tags=["SLA Dashboard"])


@router.get("/stats")
def get_sla_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get SLA statistics"""
    
    total_tickets = db.query(Ticket).count()
    tickets = db.query(Ticket).all()
    
    sla_met = 0
    sla_breached = 0
    at_risk = 0
    
    for ticket in tickets:
        # Determine SLA hours based on priority (case insensitive)
        if ticket.priority and ticket.priority.lower() == "high":
            sla_limit_hours = 24
        elif ticket.priority and ticket.priority.lower() == "medium":
            sla_limit_hours = 48
        else:
            sla_limit_hours = 72
            
        if ticket.created_at:
            elapsed = datetime.utcnow() - ticket.created_at
            elapsed_hours = elapsed.total_seconds() / 3600
            percentage_used = (elapsed_hours / sla_limit_hours) * 100
            
            if elapsed.total_seconds() < sla_limit_hours * 3600:
                sla_met += 1
                # Check if at risk (75-99% used)
                if 75 <= percentage_used < 100:
                    at_risk += 1
            else:
                sla_breached += 1
        else:
            sla_met += 1
    
    compliance_rate = (sla_met / total_tickets * 100) if total_tickets > 0 else 0
    
    return {
        "total_tickets": total_tickets,
        "sla_met": sla_met,
        "sla_breached": sla_breached,
        "at_risk": at_risk,
        "compliance_rate": round(compliance_rate, 1)
    }


@router.get("/trend")
def get_sla_trend(
    days: int = 7,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get SLA compliance trend over time"""
    
    trend_data = []
    today = datetime.utcnow().date()
    
    for i in range(days, 0, -1):
        date = today - timedelta(days=i)
        next_date = date + timedelta(days=1)
        
        # Get tickets created in this day range
        tickets = db.query(Ticket).filter(
            and_(
                Ticket.created_at >= date,
                Ticket.created_at < next_date
            )
        ).all()
        
        # Calculate compliance for that day
        if tickets:
            met_count = 0
            for ticket in tickets:
                if ticket.priority and ticket.priority.lower() == "high":
                    sla_hours = 24
                elif ticket.priority and ticket.priority.lower() == "medium":
                    sla_hours = 48
                else:
                    sla_hours = 72
                    
                if ticket.created_at:
                    elapsed = datetime.utcnow() - ticket.created_at
                    if elapsed.total_seconds() < sla_hours * 3600:
                        met_count += 1
                else:
                    met_count += 1
            
            compliance = (met_count / len(tickets)) * 100
        else:
            compliance = 0
        
        day_name = date.strftime("%a")
        trend_data.append({
            "day": day_name,
            "value": round(compliance, 1)
        })
    
    return trend_data


@router.get("/distribution")
def get_sla_distribution(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get SLA distribution (Met vs Breached)"""
    
    tickets = db.query(Ticket).all()
    
    sla_met = 0
    sla_breached = 0
    
    for ticket in tickets:
        if ticket.priority and ticket.priority.lower() == "high":
            sla_hours = 24
        elif ticket.priority and ticket.priority.lower() == "medium":
            sla_hours = 48
        else:
            sla_hours = 72
            
        if ticket.created_at:
            elapsed = datetime.utcnow() - ticket.created_at
            if elapsed.total_seconds() < sla_hours * 3600:
                sla_met += 1
            else:
                sla_breached += 1
        else:
            sla_met += 1
    
    return [
        {"name": "Met", "value": sla_met},
        {"name": "Breached", "value": sla_breached}
    ]


@router.get("/by-priority")
def get_sla_by_priority(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get SLA status grouped by priority"""
    
    priorities_list = ["High", "Medium", "Low"]
    result = []
    
    for priority in priorities_list:
        # Query with case-insensitive priority matching
        tickets = db.query(Ticket).filter(
            func.lower(Ticket.priority) == priority.lower()
        ).all()
        
        met = 0
        breached = 0
        
        for ticket in tickets:
            if ticket.priority and ticket.priority.lower() == "high":
                sla_hours = 24
            elif ticket.priority and ticket.priority.lower() == "medium":
                sla_hours = 48
            else:
                sla_hours = 72
                
            if ticket.created_at:
                elapsed = datetime.utcnow() - ticket.created_at
                if elapsed.total_seconds() < sla_hours * 3600:
                    met += 1
                else:
                    breached += 1
            else:
                met += 1
        
        result.append({
            "label": priority,
            "met": met,
            "breach": breached,
            "total": len(tickets)
        })
    
    return result


@router.get("/tickets")
def get_sla_tickets(
    priority: str = None,
    status: str = None,
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get tickets with SLA information"""
    
    query = db.query(Ticket)
    
    # Apply priority filter (case insensitive)
    if priority and priority != "All":
        query = query.filter(func.lower(Ticket.priority) == priority.lower())
    
    tickets = query.order_by(Ticket.created_at.desc()).limit(limit).all()
    
    print(f"Found {len(tickets)} tickets in database")
    
    result = []
    for ticket in tickets:
        # Capitalize priority for display
        priority_display = ticket.priority.capitalize() if ticket.priority else "Medium"
        
        # Calculate SLA hours based on priority
        if ticket.priority and ticket.priority.lower() == "high":
            sla_hours = 24
        elif ticket.priority and ticket.priority.lower() == "medium":
            sla_hours = 48
        else:
            sla_hours = 72
        
        # Calculate elapsed time
        if ticket.created_at:
            elapsed = datetime.utcnow() - ticket.created_at
            elapsed_hours = elapsed.total_seconds() / 3600
            progress = min(100, int((elapsed_hours / sla_hours) * 100)) if sla_hours > 0 else 0
            status_label = "Breached" if elapsed_hours > sla_hours else "Met"
            remaining_hours = max(0, sla_hours - elapsed_hours)
        else:
            progress = 0
            status_label = "Pending"
            remaining_hours = sla_hours
        
        # Get the actual ticket status
        actual_status = ticket.status if ticket.status else "Open"
        
        result.append({
            "id": f"#{ticket.id}",
            "title": ticket.issue_title or "Untitled",
            "category": ticket.project or "General",
            "priority": priority_display,
            "status": status_label,
            "slaStatus": f"SLA {status_label}",
            "slaDetail": f"{progress}% of {sla_hours}h resolution window used",
            "slaWindow": f"{progress}%",
            "progress": progress,
            "elapsed": f"{int(elapsed_hours)}h" if ticket.created_at else "0h",
            "target": f"{sla_hours}h",
            "remaining": f"{remaining_hours:.1f}h",
            "created": ticket.created_at.strftime("%b %d, %I:%M %p") if ticket.created_at else "",
            "actualStatus": actual_status
        })
    
    print(f"Returning {len(result)} formatted tickets")
    return result


@router.get("/policy")
def get_sla_policy(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get SLA policy reference"""
    
    return [
        {
            "priority": "High",
            "first_response": "1 hour",
            "resolution": "24 hours",
            "escalation": "5 hours",
            "penalty": "10% refund"
        },
        {
            "priority": "Medium",
            "first_response": "1 hour",
            "resolution": "10 hours",
            "escalation": "2 hours",
            "penalty": "5% credit"
        },
        {
            "priority": "Low",
            "first_response": "20 mins",
            "resolution": "3 hours",
            "escalation": "1 hour",
            "penalty": "None"
        }
    ]