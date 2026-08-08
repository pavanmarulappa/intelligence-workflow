from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, and_, case
from datetime import datetime, timedelta
from typing import Optional
from fastapi_app.core.database import get_db
from fastapi_app.models.ticket import Ticket, TicketComment
from fastapi_app.models.user import User
from fastapi_app.routes.auth import get_current_user
from fastapi_app.models.project import Project
from fastapi_app.models.department import Department

router = APIRouter(prefix="/reports", tags=["Reports & Analytics"])


@router.get("/stats")
def get_report_stats(
    days: int = 30,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get main statistics for dashboard"""
    start_date = datetime.utcnow() - timedelta(days=days)

    total_tickets = db.query(Ticket).count()
    tickets_in_range = db.query(Ticket).filter(Ticket.created_at >= start_date).count()
    resolved_tickets = db.query(Ticket).filter(Ticket.status == "Completed").count()
    resolution_rate = (resolved_tickets / total_tickets * 100) if total_tickets > 0 else 0
    open_tickets = db.query(Ticket).filter(Ticket.status != "Completed").count()
    critical_issues = db.query(Ticket).filter(
        Ticket.priority == "High",
        Ticket.status != "Completed",
    ).count()

    avg_completion_result = db.query(
        func.avg(
            case(
                (Ticket.status == "Completed", 100),
                (Ticket.status == "InProgress", 50),
                else_=0,
            )
        )
    ).scalar() or 0

    unassigned_tickets = db.query(Ticket).filter(Ticket.user_id == None).count()
    total_projects = db.query(Project).count()

    total_departments = db.query(Department).count()

    return {
        "total_tickets": total_tickets,
        "tickets_in_range": tickets_in_range,
        "resolution_rate": round(resolution_rate, 1),
        "resolved_tickets": resolved_tickets,
        "open_tickets": open_tickets,
        "critical_issues": critical_issues,
        "avg_completion": round(avg_completion_result, 1),
        "unassigned_tickets": unassigned_tickets,
        "total_projects": total_projects,
        "total_departments": total_departments,
    }


@router.get("/trend")
def get_ticket_trend(
    days: int = 30,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get ticket activity trend over time"""
    trend_data = []
    today = datetime.utcnow().date()
    days = min(days, 14)

    for i in range(days, -1, -1):
        date = today - timedelta(days=i)
        next_date = date + timedelta(days=1)
        created_count = db.query(Ticket).filter(
            and_(
                Ticket.created_at >= date,
                Ticket.created_at < next_date,
            )
        ).count()
        trend_data.append({"day": date.strftime("%b %d"), "value": created_count})

    return trend_data


@router.get("/status-breakdown")
def get_status_breakdown(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get ticket status breakdown"""
    status_colors = {
        "Pending": "#f59e0b",
        "InProgress": "#3b82f6",
        "Completed": "#10b981",
    }

    result = []
    total = db.query(Ticket).count()

    for status in ["Pending", "InProgress", "Completed"]:
        count = db.query(Ticket).filter(Ticket.status == status).count()
        if count > 0 or total == 0:
            result.append({
                "name": status,
                "value": count,
                "color": status_colors.get(status, "#64748b"),
            })

    return result


@router.get("/priority-breakdown")
def get_priority_breakdown(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get ticket breakdown by priority"""
    priority_colors = {
        "High": "#f59e0b",
        "Medium": "#3b82f6",
        "Low": "#10b981",
    }

    result = []
    for priority in ["High", "Medium", "Low"]:
        count = db.query(Ticket).filter(Ticket.priority == priority).count()
        if count > 0:
            result.append({
                "name": priority,
                "value": count,
                "fill": priority_colors.get(priority, "#64748b"),
            })

    return result


@router.get("/team-workload")
def get_team_workload(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get team workload (assigned vs resolved per user)"""
    users_with_tickets = db.query(Ticket.user_id).distinct().all()
    user_ids = [u[0] for u in users_with_tickets if u[0] is not None]

    result = []
    for user_id in user_ids[:6]:
        user = db.query(User).filter(User.id == user_id).first()
        if user:
            assigned_count = db.query(Ticket).filter(Ticket.user_id == user.id).count()
            resolved_count = db.query(Ticket).filter(
                Ticket.user_id == user.id,
                Ticket.status == "Completed",
            ).count()
            result.append({
                "name": user.full_name or user.email.split("@")[0],
                "assigned": assigned_count,
                "resolved": resolved_count,
            })

    result.sort(key=lambda x: x["assigned"], reverse=True)
    return result


@router.get("/completion-by-priority")
def get_completion_by_priority(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get completion percentage by priority"""
    radar_data = []
    priorities = ["Critical", "High", "Medium", "Low"]

    for priority in priorities:
        db_priority = "High" if priority == "Critical" else priority
        tickets = db.query(Ticket).filter(Ticket.priority == db_priority).all()

        if tickets:
            completed = sum(1 for t in tickets if t.status == "Completed")
            completion_rate = (completed / len(tickets)) * 100
        else:
            completion_rate = 0

        radar_data.append({"subject": priority, "A": round(completion_rate, 1)})

    return radar_data


# @router.get("/active-tickets")
# def get_active_tickets(
#     limit: int = 5,
#     db: Session = Depends(get_db),
#     current_user: User = Depends(get_current_user),
# ):
#     """Get most active tickets by comment count"""
#     tickets_with_comments = db.query(
#         Ticket.id,
#         Ticket.issue_title,
#         Ticket.project,
#         Ticket.department,
#         Ticket.priority,
#         Ticket.status,
#         func.count(TicketComment.id).label("comment_count"),
#     ).outerjoin(
#         TicketComment, TicketComment.ticket_id == Ticket.id
#     ).group_by(
#         Ticket.id
#     ).order_by(
#         func.count(TicketComment.id).desc()
#     ).limit(limit).all()

#     if not tickets_with_comments:
#         tickets_with_comments = db.query(
#             Ticket.id,
#             Ticket.issue_title,
#             Ticket.project,
#             Ticket.department,
#             Ticket.priority,
#             Ticket.status,
#             func.literal(0).label("comment_count"),
#         ).order_by(
#             Ticket.created_at.desc()
#         ).limit(limit).all()

#     result = []
#     for ticket in tickets_with_comments:
#         if ticket.status == "Completed":
#             completion = 100
#         elif ticket.status == "InProgress":
#             completion = 50
#         else:
#             completion = 0

#         tag_colors = {
#             "High": "bg-amber-100 text-amber-600",
#             "Medium": "bg-blue-100 text-blue-600",
#             "Low": "bg-green-100 text-green-600",
#         }
#         tag_color = tag_colors.get(ticket.priority, "bg-gray-100 text-gray-600")

#         status_colors = {
#             "Pending": "bg-blue-100 text-blue-600",
#             "InProgress": "bg-amber-100 text-amber-600",
#             "Completed": "bg-green-100 text-green-600",
#         }
#         status_color = status_colors.get(ticket.status, "bg-gray-100 text-gray-600")

#         display_status = ticket.status if ticket.status else "Open"
#         if display_status == "Pending":
#             display_status = "Open"

#         result.append({
#             "title": ticket.issue_title or "Untitled Ticket",
#             "app": ticket.project or "General",
#             "department": ticket.department or "General",
#             "tag": ticket.priority or "Medium",
#             "tagColor": tag_color,
#             "comments": ticket.comment_count,
#             "complete": f"{completion}%",
#             "status": display_status,
#             "statusColor": status_color,
#         })

#     return result


@router.get("/active-tickets")
def get_active_tickets(
    limit: int = 5,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get most active tickets by comment count"""
    try:
        # Query tickets with comment counts
        tickets_with_comments = db.query(
            Ticket.id,
            Ticket.issue_title,
            Ticket.project,
            Ticket.department,
            Ticket.priority,
            Ticket.status,
            func.count(TicketComment.id).label("comment_count"),
        ).outerjoin(
            TicketComment, TicketComment.ticket_id == Ticket.id
        ).group_by(
            Ticket.id
        ).order_by(
            func.count(TicketComment.id).desc()
        ).limit(limit).all()

        # If no tickets with comments, get recent tickets
        if not tickets_with_comments:
            tickets_with_comments = db.query(
                Ticket.id,
                Ticket.issue_title,
                Ticket.project,
                Ticket.department,
                Ticket.priority,
                Ticket.status,
                # Use 0 as literal value - MySQL compatible
                func.cast(0, func.char()).label("comment_count"),
            ).order_by(
                Ticket.created_at.desc()
            ).limit(limit).all()

        result = []
        for ticket in tickets_with_comments:
            if ticket.status == "Completed":
                completion = 100
            elif ticket.status == "InProgress":
                completion = 50
            else:
                completion = 0

            tag_colors = {
                "High": "bg-amber-100 text-amber-600",
                "Medium": "bg-blue-100 text-blue-600",
                "Low": "bg-green-100 text-green-600",
                "Critical": "bg-red-100 text-red-600",
            }
            tag_color = tag_colors.get(ticket.priority, "bg-gray-100 text-gray-600")

            status_colors = {
                "Pending": "bg-blue-100 text-blue-600",
                "InProgress": "bg-amber-100 text-amber-600",
                "Completed": "bg-green-100 text-green-600",
            }
            status_color = status_colors.get(ticket.status, "bg-gray-100 text-gray-600")

            display_status = ticket.status if ticket.status else "Open"
            if display_status == "Pending":
                display_status = "Open"

            result.append({
                "title": ticket.issue_title or "Untitled Ticket",
                "app": ticket.project or "General",
                "department": ticket.department or "General",
                "tag": ticket.priority or "Medium",
                "tagColor": tag_color,
                "comments": ticket.comment_count if hasattr(ticket, 'comment_count') else 0,
                "complete": f"{completion}%",
                "status": display_status,
                "statusColor": status_color,
            })

        return result

    except Exception as e:
        print(f"Error in get_active_tickets: {str(e)}")
        # Fallback to simple query without comment count
        tickets = db.query(Ticket).order_by(
            Ticket.created_at.desc()
        ).limit(limit).all()

        result = []
        for ticket in tickets:
            if ticket.status == "Completed":
                completion = 100
            elif ticket.status == "InProgress":
                completion = 50
            else:
                completion = 0

            tag_colors = {
                "High": "bg-amber-100 text-amber-600",
                "Medium": "bg-blue-100 text-blue-600",
                "Low": "bg-green-100 text-green-600",
                "Critical": "bg-red-100 text-red-600",
            }
            tag_color = tag_colors.get(ticket.priority, "bg-gray-100 text-gray-600")

            status_colors = {
                "Pending": "bg-blue-100 text-blue-600",
                "InProgress": "bg-amber-100 text-amber-600",
                "Completed": "bg-green-100 text-green-600",
            }
            status_color = status_colors.get(ticket.status, "bg-gray-100 text-gray-600")

            display_status = ticket.status if ticket.status else "Open"
            if display_status == "Pending":
                display_status = "Open"

            # Get comment count separately
            comment_count = db.query(func.count(TicketComment.id)).filter(
                TicketComment.ticket_id == ticket.id
            ).scalar() or 0

            result.append({
                "title": ticket.issue_title or "Untitled Ticket",
                "app": ticket.project or "General",
                "department": ticket.department or "General",
                "tag": ticket.priority or "Medium",
                "tagColor": tag_color,
                "comments": comment_count,
                "complete": f"{completion}%",
                "status": display_status,
                "statusColor": status_color,
            })

        return result


@router.get("/all-tickets")
def get_all_tickets(
    status: Optional[str] = None,
    priority: Optional[str] = None,
    project: Optional[str] = None,
    department: Optional[str] = None,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get all tickets with filters"""
    query = db.query(Ticket)

    if status and status != "All":
        query = query.filter(Ticket.status == status)

    if priority and priority != "All":
        query = query.filter(Ticket.priority == priority)

    if project and project != "All":
        query = query.filter(Ticket.project == project)

    if department and department != "All":
        query = query.filter(Ticket.department == department)

    tickets = query.order_by(Ticket.created_at.desc()).limit(limit).all()

    result = []
    for ticket in tickets:
        result.append({
            "id": ticket.id,
            "title": ticket.issue_title,
            "priority": ticket.priority,
            "status": ticket.status,
            "project": ticket.project,
            "department": ticket.department,
            "created_at": ticket.created_at.isoformat() if ticket.created_at else None,
            "user_id": ticket.user_id,
        })

    return result


@router.get("/project-breakdown")
def get_project_breakdown(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Ticket count by project"""
    projects = (
        db.query(
            Ticket.project,
            func.count(Ticket.id).label("count"),
        )
        .group_by(Ticket.project)
        .all()
    )

    return [
        {"name": project or "Unknown", "value": count}
        for project, count in projects
    ]


@router.get("/department-breakdown")
def get_department_breakdown(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Ticket count by department"""
    departments = (
        db.query(
            Ticket.department,
            func.count(Ticket.id).label("count"),
        )
        .group_by(Ticket.department)
        .all()
    )

    return [
        {"name": department or "Unknown", "value": count}
        for department, count in departments
    ]


@router.get("/project-summary")
def get_project_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Project-level summary for dashboard table"""
    priority_rank = {"High": 3, "Medium": 2, "Low": 1}
    summaries: dict[str, dict] = {}

    for ticket in db.query(Ticket).all():
        project = ticket.project or "Unknown"
        if project not in summaries:
            summaries[project] = {
                "project": project,
                "department": ticket.department or "General",
                "priority": ticket.priority or "Medium",
                "tickets": 0,
                "completed": 0,
                "pending": 0,
                "_priority_rank": priority_rank.get(ticket.priority, 0),
            }

        summary = summaries[project]
        summary["tickets"] += 1
        if ticket.status == "Completed":
            summary["completed"] += 1
        else:
            summary["pending"] += 1

        rank = priority_rank.get(ticket.priority, 0)
        if rank > summary["_priority_rank"]:
            summary["_priority_rank"] = rank
            summary["priority"] = ticket.priority or summary["priority"]

    return [
        {
            "id": idx,
            "project": summary["project"],
            "department": summary["department"],
            "priority": summary["priority"],
            "tickets": summary["tickets"],
            "completed": summary["completed"],
            "pending": summary["pending"],
        }
        for idx, summary in enumerate(summaries.values(), start=1)
    ]


@router.get("/department-summary")
def get_department_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Department-level summary for dashboard table"""
    summaries: dict[str, dict] = {}

    for ticket in db.query(Ticket).all():
        department = ticket.department or "Unknown"
        if department not in summaries:
            summaries[department] = {"projects": set(), "users": set()}

        if ticket.project:
            summaries[department]["projects"].add(ticket.project)
        if ticket.user_id is not None:
            summaries[department]["users"].add(ticket.user_id)

    return [
        {
            "department": department,
            "projects": len(data["projects"]),
            "users": len(data["users"]),
        }
        for department, data in summaries.items()
    ]
