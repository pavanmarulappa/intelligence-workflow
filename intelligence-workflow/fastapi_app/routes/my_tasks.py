from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from fastapi_app.core.database import get_db
from fastapi_app.models.ticket import Ticket
from fastapi_app.models.product import Product
from fastapi_app.routes.auth import get_current_user, check_permission
from fastapi_app.models.ticket import TicketAssignment

router = APIRouter(
    prefix="/my-tasks",
    tags=["My Tasks"]
)

@router.get("/")
def get_my_tasks(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    assignments = db.query(TicketAssignment).filter(
        TicketAssignment.user_id == current_user.id
    ).all()

    result = []

    for assignment in assignments:

        ticket = db.query(Ticket).filter(
            Ticket.id == assignment.ticket_id
        ).first()

        if not ticket:
            continue

        result.append({
            "ticket_id": ticket.id,
            "priority": ticket.priority,
            "status": ticket.status,
            "issue_title": ticket.issue_title,
            "description": ticket.description,
            "created_at": ticket.created_at,
            "updated_at": ticket.updated_at
        })

    return result

@router.get("/count")
def total_tasks_count(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
    #user = Depends(check_permission("My Tasks"))
):
    count = db.query(TicketAssignment).filter(
        TicketAssignment.user_id == current_user.id
    ).count()

    return {"total_tasks": count}

@router.get("/count/critical")
def critical_tasks_count(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
    user = Depends(check_permission("My Tasks"))
):
    assignments = db.query(TicketAssignment).filter(
        TicketAssignment.user_id == current_user.id
    ).all()

    count = 0

    for assignment in assignments:
        ticket = db.query(Ticket).filter(
            Ticket.id == assignment.ticket_id,
            Ticket.priority == "Critical"
        ).first()

        if ticket:
            count += 1

    return {"critical_tasks": count}

@router.get("/count/inprogress")
def inprogress_count(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
    user = Depends(check_permission("My Tasks"))
):
    assignments = db.query(TicketAssignment).filter(
        TicketAssignment.user_id == current_user.id
    ).all()

    count = 0

    for assignment in assignments:
        ticket = db.query(Ticket).filter(
            Ticket.id == assignment.ticket_id,
            Ticket.status == "InProgress"
        ).first()

        if ticket:
            count += 1

    return {"inprogress_tasks": count}

@router.get("/count/pending")
def pending_count(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
    user = Depends(check_permission("My Tasks"))
):
    assignments = db.query(TicketAssignment).filter(
        TicketAssignment.user_id == current_user.id
    ).all()

    count = 0

    for assignment in assignments:
        ticket = db.query(Ticket).filter(
            Ticket.id == assignment.ticket_id,
            Ticket.status == "Pending"
        ).first()

        if ticket:
            count += 1

    return {"pending_tasks": count}