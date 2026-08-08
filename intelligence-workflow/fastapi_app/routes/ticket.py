# # from fastapi import APIRouter, Depends
# # from sqlalchemy.orm import Session
# # from datetime import datetime
# # from fastapi_app.core.database import get_db
# # from fastapi_app.models.ticket import Ticket
# # from fastapi_app.models.product import Product
# # from fastapi import HTTPException
# # from pydantic import BaseModel
# # from fastapi import File, UploadFile, Form, File, Request
# # from typing import Literal
# # from typing import Optional
# # from typing import List
# # from fastapi_app.models.ticket import DraftTicket
# # from fastapi_app.models.user import User
# # from sqlalchemy import func
# # from fastapi_app.models.user_notification import Notification
# # from fastapi_app.models import user_notification
# # from fastapi_app.models.ticket import TicketAssignment
# # from fastapi_app.models.ticket import TicketComment
# # #from fastapi_app.models.user_product import UserProduct
# # from fastapi_app.routes.auth import get_current_user
# # from fastapi_app.routes.auth import check_permission
# # from fastapi_app.models.user_activity_log import UserActivityLog
# # from fastapi_app.models.ticket_history import TicketHistory
# # from fastapi_app.models.admin_notification import AdminNotification
# # from fastapi_app.models.orchestration import OrchestrationLog
# # import shutil
# # import os
# # from fastapi_app.routes.auth import get_current_user
# # from fastapi_app.models.ticket_history import TicketHistory

# # class CommentRequest(BaseModel):
# #     comment: str

# # class StatusUpdate(BaseModel):
# #     status: Literal["Pending", "InProgress", "Completed"] = "Pending"

# # class DraftCreate(BaseModel):
# #     product_id: Optional[int] = None
# #     priority: Optional[str] = None
# #     issue_title: Optional[str] = None
# #     description: Optional[str] = None
# #     screenshot: Optional[str] = None

# # class UserResponse(BaseModel):
# #     id: int
# #     email: str
# #     role: str

# #     class Config:
# #         orm_mode = True

# # class TicketCreate(BaseModel):
# #     product_id: int
# #     priority: str
# #     issue_title: str
# #     description: str

# # router = APIRouter(prefix="/tickets", tags=["Ticket Management"])

# # @router.post("/")
# # def create_ticket(
# #     product: str = Form(...),
# #     priority: str = Form(...),
# #     issue_title: str = Form(...),
# #     description: str = Form(...),
# #     file: UploadFile = File(None),
# #     db: Session = Depends(get_db),
# #     current_user = Depends(get_current_user),
# #     #user = Depends(check_permission("New Tickets"))
# # ):

# #     print("CREATE TICKET API HIT")
# #     print("CURRENT USER:", current_user)

# #     #product = db.query(Product).filter(Product.id == product_id).first()
# #     #if not product:
# #         #raise HTTPException(status_code=400, detail="Invalid product")

# #     user_id = current_user.id  

# #     #mapping = db.query(UserProduct).filter(
# #     #UserProduct.user_id == user_id,
# #     #UserProduct.product_id == product_id
# #     #).first()

# #     #if not mapping:
# #     #  raise HTTPException(403, "Product not selected by user")
    
# #     file_path = None  # ✅ important

# #     if file and file.filename != "":
# #         upload_dir = os.path.join("fastapi_app", "ticket_uploads")
# #         os.makedirs(upload_dir, exist_ok=True)

# #         file_path = os.path.join(upload_dir, file.filename)

# #         with open(file_path, "wb") as buffer:
# #             shutil.copyfileobj(file.file, buffer)

# #         print("FILE SAVED AT:", file_path)
# #     else:
# #         print("NO FILE UPLOADED")

# #     # ✅ CREATE TICKET
# #     print("MODEL COLUMNS:", Ticket.__table__.columns.keys())
# #     new_ticket = Ticket(
# #         product=product,
# #         priority=priority,
# #         issue_title=issue_title,
# #         description=description,
# #         screenshot=file_path
# # )
# #     db.add(new_ticket)
# #     db.commit()
# #     db.refresh(new_ticket)


# # # ✅ 1. START ORCHESTRATION
# #     orch = OrchestrationLog(
# #         workflow_name="Ticket Creation Workflow",
# #         status="running",
# #         progress=10
# #     )
# #     db.add(orch)
# #     db.commit()
# #     db.refresh(orch)


# # # ✅ 2. ADMIN NOTIFICATION
# #     admin_notification = AdminNotification(
# #         title="New Ticket Created",
# #         message=f"Ticket #{new_ticket.id} created",
# #         category=product,
# #         type="info"
# #     )
# #     db.add(admin_notification)
# #     db.commit()


# # # ✅ 3. USER ACTIVITY LOG
# #     log = UserActivityLog(
# #         user_id=current_user.id,
# #         ticket_id=new_ticket.id,
# #         action_type="create",
# #         description="Ticket created"
# #     )
# #     db.add(log)
# #     db.commit()


# # # ✅ 4. USER NOTIFICATION
# #     user_notification = Notification(
# #         message="New ticket created",
# #         is_read=False
# #     )
# #     db.add(user_notification)
# #     db.commit()

# #     orch.status = "completed"
# #     orch.progress = 100
# #     orch.completed_at = datetime.utcnow()

# #     db.commit()

# #     return {"message": "Ticket created successfully", "ticket": new_ticket.id}

# # @router.get("/")
# # def get_tickets(
# #     db: Session = Depends(get_db),
# #     #user = Depends(check_permission("My Tickets"))
# # ):
# #       return db.query(Ticket).all()

# # @router.get("/recent")
# # def get_recent_tickets(
# #     db: Session = Depends(get_db),
# #     #user = Depends(check_permission("My Tickets"))
# # ):
# #     return db.query(Ticket).order_by(Ticket.id.desc()).limit(5).all()

# # @router.delete("/{ticket_id}")
# # def delete_ticket(
# #     ticket_id: int,
# #     db: Session = Depends(get_db)
# # ):
# #     ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()

# #     if not ticket:
# #         raise HTTPException(status_code=404, detail="Ticket not found")

# #     # DELETE CHILD TABLE RECORDS FIRST

# #     db.query(TicketHistory).filter(
# #         TicketHistory.ticket_id == ticket_id
# #     ).delete()

# #     db.query(TicketComment).filter(
# #         TicketComment.ticket_id == ticket_id
# #     ).delete()

# #     db.query(TicketAssignment).filter(
# #         TicketAssignment.ticket_id == ticket_id
# #     ).delete()

# #     db.query(UserActivityLog).filter(
# #         UserActivityLog.ticket_id == ticket_id
# #     ).delete()

# #     # DELETE MAIN TICKET
# #     db.delete(ticket)

# #     db.commit()

# #     return {"message": "Ticket deleted successfully"}


# # @router.get("/pending")
# # def get_pending_tickets(db: Session = Depends(get_db)):
# #     user = Depends(check_permission("My Tickets"))
# #     return db.query(Ticket).filter(Ticket.status == "Pending").all()

# # @router.get("/inprogress")
# # def get_inprogress_tickets(db: Session = Depends(get_db)):
# #     return db.query(Ticket).filter(Ticket.status == "InProgress").all()

# # @router.get("/completed")
# # def get_completed_tickets(db: Session = Depends(get_db)):
# #     user = Depends(check_permission("My Tickets"))
# #     return db.query(Ticket).filter(Ticket.status == "Completed").all()

# # @router.get("/{ticket_id}")
# # def get_ticket(ticket_id: int, db: Session = Depends(get_db)):
# #     user = Depends(check_permission("My Tickets"))

# #     ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()

# #     if not ticket:
# #         raise HTTPException(status_code=404, detail="Ticket not found")

# #     return ticket

# # @router.get("/drafts")
# # def get_drafts(db: Session = Depends(get_db)):
# #     return db.query(DraftTicket).all()

# # @router.post("/drafts")
# # def save_draft(data: DraftCreate, db: Session = Depends(get_db)):
# #     draft = DraftTicket(
# #     product_id=data.product_id,
# #     priority=data.priority,
# #     issue_title=data.issue_title,
# #     description=data.description,
# #     screenshot=data.screenshot
# # )
# #     db.add(draft)
# #     db.commit()
# #     db.refresh(draft)
# #     return draft

# # @router.put("/drafts/{draft_id}")
# # def update_draft(draft_id: int, data: DraftCreate, db: Session = Depends(get_db)):
# #     draft = db.query(DraftTicket).filter(DraftTicket.id == draft_id).first()
    
# #     if not draft:
# #         return {"error": "Draft not found"}

# #     draft.product_id = data.product_id or draft.product_id
# #     draft.priority = data.priority or draft.priority
# #     draft.issue_title = data.issue_title or draft.issue_title
# #     draft.description = data.description or draft.description
# #     draft.screenshot = data.screenshot or draft.screenshot

# #     db.commit()
# #     db.refresh(draft)
# #     return draft

# # @router.delete("/drafts/{draft_id}")
# # def delete_draft(draft_id: int, db: Session = Depends(get_db)):
# #     draft = db.query(DraftTicket).filter(DraftTicket.id == draft_id).first()
    
# #     if not draft:
# #         return {"error": "Draft not found"}

# #     db.delete(draft)
# #     db.commit()
# #     return {"message": "Draft deleted successfully"}

# # @router.post("/drafts/{draft_id}/submit")
# # def submit_draft(draft_id: int, db: Session = Depends(get_db)):
# #     draft = db.query(DraftTicket).filter(DraftTicket.id == draft_id).first()

# #     if not draft:
# #         return {"error": "Draft not found"}

# #     ticket = Ticket(
# #         product_id=draft.product_id,
# #         priority=draft.priority,
# #         issue_title=draft.issue_title,
# #         description=draft.description,
# #         screenshot=draft.screenshot,
# #         status="Pending"
# #     )

# #     db.add(ticket)

# #     # delete draft
# #     db.delete(draft)

# #     db.commit()
# #     db.refresh(ticket)

# #     return ticket

# # @router.get("/tickets-count")
# # def get_ticket_counts(db: Session = Depends(get_db)):

# #     pending = db.query(Ticket).filter(Ticket.status == "Pending").count()
# #     inprogress = db.query(Ticket).filter(Ticket.status == "InProgress").count()
# #     completed = db.query(Ticket).filter(Ticket.status == "Completed").count()
# #     total = db.query(Ticket).count()

# #     return {
# #         "pending": pending,
# #         "inprogress": inprogress,
# #         "completed": completed,
# #         "total": total
# #     }

# # @router.put("/{ticket_id}")
# # def update_ticket(
# #     ticket_id: int,
# #     issue_title: str = None,
# #     description: str = None,
# #     priority: str = None,
# #     status: str = None,
# #     db: Session = Depends(get_db),
# #     current_user = Depends(get_current_user),
# #     user = Depends(check_permission("My Tickets"))
# # ):
# #     ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()

# #     if not ticket:
# #         raise HTTPException(status_code=404, detail="Ticket not found")

# #     # ✅ OLD VALUES
# #     old_status = ticket.status
# #     old_priority = ticket.priority
# #     old_description = ticket.description
# #     old_title = ticket.issue_title

# #     # ✅ UPDATE
# #     if issue_title:
# #         ticket.issue_title = issue_title

# #     if description:
# #         ticket.description = description

# #     if priority:
# #         ticket.priority = priority

# #     if status:
# #         valid_status = ["Pending", "InProgress", "Completed"]
# #         if status not in valid_status:
# #             raise HTTPException(status_code=400, detail="Invalid status")
# #         ticket.status = status

# #     db.commit()
# #     db.refresh(ticket)

# #     # ✅ HISTORY LOGS
# #     if status and old_status != ticket.status:
# #         db.add(TicketHistory(
# #             ticket_id=ticket.id,
# #             changed_by=current_user.id,
# #             field_changed="status",
# #             old_value=old_status,
# #             new_value=ticket.status
# #         ))

# #     if priority and old_priority != ticket.priority:
# #         db.add(TicketHistory(
# #             ticket_id=ticket.id,
# #             changed_by=current_user.id,
# #             field_changed="priority",
# #             old_value=old_priority,
# #             new_value=ticket.priority
# #         ))

# #     if description and old_description != ticket.description:
# #         db.add(TicketHistory(
# #             ticket_id=ticket.id,
# #             changed_by=current_user.id,
# #             field_changed="description",
# #             old_value=old_description,
# #             new_value=ticket.description
# #         ))

# #     if issue_title and old_title != ticket.issue_title:
# #         db.add(TicketHistory(
# #             ticket_id=ticket.id,
# #             changed_by=current_user.id,
# #             field_changed="issue_title",
# #             old_value=old_title,
# #             new_value=ticket.issue_title
# #         ))

# #     db.commit()

# #     return {"message": "Ticket updated successfully"}

# # @router.post("/{ticket_id}/assign")
# # def assign_users(
# #     ticket_id: int,
# #     user_ids: list[int],
# #     db: Session = Depends(get_db),
# #     current_user = Depends(get_current_user)
# # ):
# #     ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()

# #     if not ticket:
# #         raise HTTPException(status_code=404, detail="Ticket not found")

# #     for uid in user_ids:
# #         user = db.query(User).filter(User.id == uid).first()

# #         if not user:
# #             raise HTTPException(status_code=404, detail="User not found")

# #         assignment = TicketAssignment(
# #             ticket_id=ticket_id,
# #             user_id=uid,
# #             assigned_by=current_user.id
# #         )

# #         db.add(assignment)

# #     db.commit()

# #     return {"message": "Users assigned successfully"}
    
# # @router.get("/{ticket_id}/assigned-users")
# # def get_assigned_users(
# #     ticket_id: int,
# #     db: Session = Depends(get_db),
# #     user = Depends(check_permission("My Tickets"))
# # ):
# #     assignments = db.query(TicketAssignment).filter(
# #         TicketAssignment.ticket_id == ticket_id
# #     ).all()

# #     result = []

# #     for a in assignments:
# #         user = db.query(User).filter(User.id == a.user_id).first()
# #         result.append({
# #             "user_id": user.id,
# #             "email": user.email,
# #             "assigned_at": a.created_at
# #         })

# #     return result

# # @router.delete("/{ticket_id}/assign/{user_id}")
# # def remove_assignment(
# #     ticket_id: int,
# #     user_id: int,
# #     db: Session = Depends(get_db),
# #     current_user = Depends(get_current_user),
# #     user = Depends(check_permission("My Tickets"))
# # ):
# #     assignment = db.query(TicketAssignment).filter(
# #         TicketAssignment.ticket_id == ticket_id,
# #         TicketAssignment.user_id == user_id
# #     ).first()

# #     if not assignment:
# #         raise HTTPException(404, "Assignment not found")

# #     db.delete(assignment)

# #     # ✅ Activity log
# #     log = UserActivityLog(
# #         user_id=current_user.id,
# #         ticket_id=ticket_id,
# #         action_type="unassign",
# #         description=f"User {user_id} removed"
# #     )
# #     db.add(log)

# #     db.commit()

# #     return {"message": "User removed from ticket"}

# # @router.get("/tickets-count")
# # def get_ticket_counts(
# #     db: Session = Depends(get_db),
# #     user = Depends(check_permission("Reports"))
# # ):
# #     pending = db.query(Ticket).filter(Ticket.status == "Pending").count()
# #     inprogress = db.query(Ticket).filter(Ticket.status == "InProgress").count()
# #     completed = db.query(Ticket).filter(Ticket.status == "Completed").count()
# #     total = db.query(Ticket).count()

# #     return {
# #         "total": total,
# #         "pending": pending,
# #         "inprogress": inprogress,
# #         "completed": completed
# #     }

# # @router.get("/users-count")
# # def get_user_counts(
# #     db: Session = Depends(get_db),
# #     user = Depends(check_permission("Analytics"))
# # ):
# #     total = db.query(User).count()
# #     active = db.query(User).filter(User.is_active == True).count()
# #     developers = db.query(User).filter(User.role == "developer").count()
# #     viewers = db.query(User).filter(User.role == "viewer").count()

# #     return {
# #         "total_users": total,
# #         "active_users": active,
# #         "developers": developers,
# #         "viewers": viewers
# #     }

# # @router.get("/recent-tickets")
# # def recent_tickets(
# #     db: Session = Depends(get_db),
# #     user = Depends(check_permission("Reports"))
# # ):
# #     return db.query(Ticket).order_by(Ticket.id.desc()).limit(5).all()

# # @router.get("/{ticket_id}/history")
# # def get_ticket_history(
# #     ticket_id: int,
# #     db: Session = Depends(get_db),
# #     user = Depends(check_permission("My Tickets"))
# # ):
# #     return db.query(TicketHistory)\
# #         .filter(TicketHistory.ticket_id == ticket_id)\
# #         .order_by(TicketHistory.changed_at.desc())\
# #         .all()

# # @router.post("/{ticket_id}/comments")
# # def add_comment(
# #     ticket_id: int,
# #     data: CommentRequest,
# #     db: Session = Depends(get_db),
# #     current_user = Depends(get_current_user)
# # ):
# #     ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()

# #     if not ticket:
# #         raise HTTPException(404, "Ticket not found")

# #     comment = TicketComment(
# #         ticket_id=ticket_id,
# #         user_id=current_user.id,
# #         comment_text=data.comment
# #     )

# #     db.add(comment)
# #     db.commit()

# #     return {"message": "Comment added successfully"}

# # @router.get("/{ticket_id}/comments")
# # def get_comments(
# #     ticket_id: int,
# #     db: Session = Depends(get_db),
# #     current_user = Depends(get_current_user)
# # ):
# #     ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()

# #     if not ticket:
# #         raise HTTPException(404, "Ticket not found")

# #     comments = db.query(TicketComment).filter(
# #         TicketComment.ticket_id == ticket_id
# #     ).order_by(TicketComment.created_at.desc()).all()

# #     result = []

# #     for comment in comments:
# #         user = db.query(User).filter(
# #             User.id == comment.user_id
# #         ).first()

# #         result.append({
# #             "comment": comment.comment_text,
# #             "user_name": user.full_name if user else None,
# #             "created_at": comment.created_at
# #         })

# #     return result

# # @router.get("/{ticket_id}/comments/count")
# # def comments_count(
# #     ticket_id: int,
# #     db: Session = Depends(get_db),
# #     current_user = Depends(get_current_user)
# # ):
# #     count = db.query(TicketComment).filter(
# #         TicketComment.ticket_id == ticket_id
# #     ).count()

# #     return {"comments_count": count}


# from fastapi import APIRouter, Depends, HTTPException
# from sqlalchemy.orm import Session
# from datetime import datetime
# from fastapi_app.core.database import get_db
# from fastapi_app.models.ticket import Ticket, DraftTicket, TicketAssignment, TicketComment
# from fastapi_app.models.user import User
# from fastapi_app.models.user_notification import Notification
# from fastapi_app.models.user_activity_log import UserActivityLog
# from fastapi_app.models.ticket_history import TicketHistory
# from fastapi_app.models.admin_notification import AdminNotification
# from fastapi_app.models.orchestration import OrchestrationLog
# from fastapi_app.routes.auth import get_current_user
# from fastapi import UploadFile, File, Form
# from pydantic import BaseModel
# from typing import Optional, List
# from typing import Literal
# import shutil
# import os

# router = APIRouter(prefix="/tickets", tags=["Ticket Management"])

# # ==================== SCHEMAS ====================
# class CommentRequest(BaseModel):
#     comment: str

# class StatusUpdate(BaseModel):
#     status: Literal["Pending", "InProgress", "Completed"] = "Pending"

# class DraftCreate(BaseModel):
#     product: Optional[str] = None
#     priority: Optional[str] = None
#     issue_title: Optional[str] = None
#     description: Optional[str] = None
#     screenshot: Optional[str] = None

# class UserResponse(BaseModel):
#     id: int
#     email: str
#     role: str

#     class Config:
#         orm_mode = True

# class TicketCreate(BaseModel):
#     product: int
#     priority: str
#     issue_title: str
#     description: str


# # ==================== CREATE TICKET ====================
# @router.post("/")
# def create_ticket(
#     product: str = Form(...),
#     priority: str = Form(...),
#     issue_title: str = Form(...),
#     description: str = Form(...),
#     screenshot: UploadFile = File(None),
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user),
# ):
#     print("CREATE TICKET API HIT")
#     print("CURRENT USER:", current_user)

#     user_id = current_user.id  

#     # Save file if uploaded
#     file_path = None
#     if screenshot and screenshot.filename != "":
#         upload_dir = os.path.join("fastapi_app", "ticket_uploads")
#         os.makedirs(upload_dir, exist_ok=True)

#         # Generate unique filename
#         timestamp = int(datetime.now().timestamp())
#         file_extension = screenshot.filename.split(".")[-1]
#         unique_filename = f"ticket_{user_id}_{timestamp}.{file_extension}"
#         file_path = os.path.join(upload_dir, unique_filename)

#         with open(file_path, "wb") as buffer:
#             shutil.copyfileobj(screenshot.file, buffer)

#         print("FILE SAVED AT:", file_path)
#     else:
#         print("NO FILE UPLOADED")

#     # ✅ CREATE TICKET WITH user_id
#     new_ticket = Ticket(
#         user_id=user_id,
#         product=product,
#         priority=priority,
#         issue_title=issue_title,
#         description=description,
#         screenshot=file_path,
#         status="Pending",
#         created_at=datetime.now(),
#         updated_at=datetime.now()
#     )
    
#     db.add(new_ticket)
#     db.commit()
#     db.refresh(new_ticket)

#     # ✅ 1. START ORCHESTRATION
#     orch = OrchestrationLog(
#         workflow_name="Ticket Creation Workflow",
#         status="running",
#         progress=10
#     )
#     db.add(orch)
#     db.commit()
#     db.refresh(orch)

#     # ✅ 2. ADMIN NOTIFICATION
#     admin_notification = AdminNotification(
#         title="New Ticket Created",
#         message=f"Ticket #{new_ticket.id} created by {current_user.full_name or current_user.email}",
#         category=product,
#         type="info"
#     )
#     db.add(admin_notification)
#     db.commit()

#     # ✅ 3. USER ACTIVITY LOG
#     log = UserActivityLog(
#         user_id=current_user.id,
#         ticket_id=new_ticket.id,
#         action_type="create",
#         description=f"Ticket '{issue_title}' created"
#     )
#     db.add(log)
#     db.commit()

#     # ✅ 4. USER NOTIFICATION
#     user_notification = Notification(
#         user_id=current_user.id,
#         message=f"Your ticket '{issue_title}' has been created successfully.",
#         is_read=False,
#         created_at=datetime.now()
#     )
#     db.add(user_notification)
#     db.commit()

#     # Update orchestration status
#     orch.status = "completed"
#     orch.progress = 100
#     orch.completed_at = datetime.utcnow()
#     db.commit()

#     return {"message": "Ticket created successfully", "ticket_id": new_ticket.id}


# # ==================== GET ALL TICKETS ====================
# @router.get("/")
# def get_tickets(
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     return db.query(Ticket).all()


# # ==================== GET RECENT TICKETS ====================
# @router.get("/recent")
# def get_recent_tickets(
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     return db.query(Ticket).order_by(Ticket.id.desc()).limit(5).all()


# # ==================== DELETE TICKET ====================
# @router.delete("/{ticket_id}")
# def delete_ticket(
#     ticket_id: int,
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()

#     if not ticket:
#         raise HTTPException(status_code=404, detail="Ticket not found")

#     # DELETE CHILD TABLE RECORDS FIRST
#     db.query(TicketHistory).filter(TicketHistory.ticket_id == ticket_id).delete()
#     db.query(TicketComment).filter(TicketComment.ticket_id == ticket_id).delete()
#     db.query(TicketAssignment).filter(TicketAssignment.ticket_id == ticket_id).delete()
#     db.query(UserActivityLog).filter(UserActivityLog.ticket_id == ticket_id).delete()

#     # DELETE MAIN TICKET
#     db.delete(ticket)
#     db.commit()

#     return {"message": "Ticket deleted successfully"}


# # ==================== GET TICKETS BY STATUS ====================
# @router.get("/pending")
# def get_pending_tickets(
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     return db.query(Ticket).filter(Ticket.status == "Pending").all()


# @router.get("/inprogress")
# def get_inprogress_tickets(
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     return db.query(Ticket).filter(Ticket.status == "InProgress").all()


# @router.get("/completed")
# def get_completed_tickets(
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     return db.query(Ticket).filter(Ticket.status == "Completed").all()


# # ==================== GET SINGLE TICKET ====================
# @router.get("/{ticket_id}")
# def get_ticket(
#     ticket_id: int,
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()

#     if not ticket:
#         raise HTTPException(status_code=404, detail="Ticket not found")

#     return ticket


# # ==================== DRAFT TICKETS ====================
# @router.get("/drafts")
# def get_drafts(
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     drafts = db.query(DraftTicket).all()
#     return drafts


# @router.post("/drafts")
# def save_draft(
#     data: DraftCreate,
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     print("DRAFT API HIT")
    
#     draft = DraftTicket(
#         product=data.product,
#         priority=data.priority,
#         issue_title=data.issue_title,
#         description=data.description,
#         screenshot=data.screenshot
#     )
#     db.add(draft)
#     db.commit()
#     db.refresh(draft)

#     print("SAVED DRAFT ID:", draft.id)
#     return draft


# @router.put("/drafts/{draft_id}")
# def update_draft(
#     draft_id: int,
#     data: DraftCreate,
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     draft = db.query(DraftTicket).filter(DraftTicket.id == draft_id).first()
    
#     if not draft:
#         return {"error": "Draft not found"}

#     draft.product = data.product or draft.product
#     draft.priority = data.priority or draft.priority
#     draft.issue_title = data.issue_title or draft.issue_title
#     draft.description = data.description or draft.description
#     draft.screenshot = data.screenshot or draft.screenshot

#     db.commit()
#     db.refresh(draft)
#     return draft


# @router.delete("/drafts/{draft_id}")
# def delete_draft(
#     draft_id: int,
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     draft = db.query(DraftTicket).filter(DraftTicket.id == draft_id).first()
    
#     if not draft:
#         return {"error": "Draft not found"}

#     db.delete(draft)
#     db.commit()
#     return {"message": "Draft deleted successfully"}


# @router.post("/drafts/{draft_id}/submit")
# def submit_draft(
#     draft_id: int,
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     draft = db.query(DraftTicket).filter(DraftTicket.id == draft_id).first()

#     if not draft:
#         return {"error": "Draft not found"}

#     ticket = Ticket(
#         product=draft.product,
#         priority=draft.priority,
#         issue_title=draft.issue_title,
#         description=draft.description,
#         screenshot=draft.screenshot,
#         status="Pending"
#     )

#     db.add(ticket)
#     db.delete(draft)
#     db.commit()
#     db.refresh(ticket)

#     return ticket


# # ==================== TICKET COUNTS ====================
# @router.get("/tickets-count")
# def get_ticket_counts(
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     pending = db.query(Ticket).filter(Ticket.status == "Pending").count()
#     inprogress = db.query(Ticket).filter(Ticket.status == "InProgress").count()
#     completed = db.query(Ticket).filter(Ticket.status == "Completed").count()
#     total = db.query(Ticket).count()

#     return {
#         "pending": pending,
#         "inprogress": inprogress,
#         "completed": completed,
#         "total": total
#     }


# # ==================== UPDATE TICKET ====================
# @router.put("/{ticket_id}")
# def update_ticket(
#     ticket_id: int,
#     issue_title: str = None,
#     description: str = None,
#     priority: str = None,
#     status: str = None,
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()

#     if not ticket:
#         raise HTTPException(status_code=404, detail="Ticket not found")

#     # OLD VALUES
#     old_status = ticket.status
#     old_priority = ticket.priority
#     old_description = ticket.description
#     old_title = ticket.issue_title

#     # UPDATE
#     if issue_title:
#         ticket.issue_title = issue_title
#     if description:
#         ticket.description = description
#     if priority:
#         ticket.priority = priority
#     if status:
#         valid_status = ["Pending", "InProgress", "Completed"]
#         if status not in valid_status:
#             raise HTTPException(status_code=400, detail="Invalid status")
#         ticket.status = status

#     db.commit()
#     db.refresh(ticket)

#     # HISTORY LOGS
#     if status and old_status != ticket.status:
#         db.add(TicketHistory(
#             ticket_id=ticket.id,
#             changed_by=current_user.id,
#             field_changed="status",
#             old_value=old_status,
#             new_value=ticket.status
#         ))

#     if priority and old_priority != ticket.priority:
#         db.add(TicketHistory(
#             ticket_id=ticket.id,
#             changed_by=current_user.id,
#             field_changed="priority",
#             old_value=old_priority,
#             new_value=ticket.priority
#         ))

#     if description and old_description != ticket.description:
#         db.add(TicketHistory(
#             ticket_id=ticket.id,
#             changed_by=current_user.id,
#             field_changed="description",
#             old_value=old_description,
#             new_value=ticket.description
#         ))

#     if issue_title and old_title != ticket.issue_title:
#         db.add(TicketHistory(
#             ticket_id=ticket.id,
#             changed_by=current_user.id,
#             field_changed="issue_title",
#             old_value=old_title,
#             new_value=ticket.issue_title
#         ))

#     db.commit()

#     return {"message": "Ticket updated successfully"}


# # ==================== ASSIGN USERS TO TICKET ====================
# @router.post("/{ticket_id}/assign")
# def assign_users(
#     ticket_id: int,
#     user_ids: List[int],
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()

#     if not ticket:
#         raise HTTPException(status_code=404, detail="Ticket not found")

#     for uid in user_ids:
#         user = db.query(User).filter(User.id == uid).first()
#         if not user:
#             raise HTTPException(status_code=404, detail=f"User {uid} not found")

#         assignment = TicketAssignment(
#             ticket_id=ticket_id,
#             user_id=uid,
#             assigned_by=current_user.id
#         )
#         db.add(assignment)

#     db.commit()
#     return {"message": "Users assigned successfully"}


# # ==================== GET ASSIGNED USERS ====================
# @router.get("/{ticket_id}/assigned-users")
# def get_assigned_users(
#     ticket_id: int,
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     assignments = db.query(TicketAssignment).filter(
#         TicketAssignment.ticket_id == ticket_id
#     ).all()

#     result = []
#     for a in assignments:
#         user = db.query(User).filter(User.id == a.user_id).first()
#         if user:
#             result.append({
#                 "user_id": user.id,
#                 "email": user.email,
#                 "full_name": user.full_name,
#                 "assigned_at": a.created_at
#             })

#     return result


# # ==================== REMOVE ASSIGNMENT ====================
# @router.delete("/{ticket_id}/assign/{user_id}")
# def remove_assignment(
#     ticket_id: int,
#     user_id: int,
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     assignment = db.query(TicketAssignment).filter(
#         TicketAssignment.ticket_id == ticket_id,
#         TicketAssignment.user_id == user_id
#     ).first()

#     if not assignment:
#         raise HTTPException(404, "Assignment not found")

#     db.delete(assignment)

#     log = UserActivityLog(
#         user_id=current_user.id,
#         ticket_id=ticket_id,
#         action_type="unassign",
#         description=f"User {user_id} removed from ticket"
#     )
#     db.add(log)
#     db.commit()

#     return {"message": "User removed from ticket"}


# # ==================== USER COUNTS ====================
# @router.get("/users-count")
# def get_user_counts(
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     total = db.query(User).count()
#     active = db.query(User).filter(User.is_active == True).count()
#     developers = db.query(User).filter(User.role == "developer").count()
#     viewers = db.query(User).filter(User.role == "viewer").count()

#     return {
#         "total_users": total,
#         "active_users": active,
#         "developers": developers,
#         "viewers": viewers
#     }


# # ==================== RECENT TICKETS ====================
# @router.get("/recent-tickets")
# def recent_tickets(
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     return db.query(Ticket).order_by(Ticket.id.desc()).limit(5).all()


# # ==================== TICKET HISTORY ====================
# @router.get("/{ticket_id}/history")
# def get_ticket_history(
#     ticket_id: int,
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     return db.query(TicketHistory)\
#         .filter(TicketHistory.ticket_id == ticket_id)\
#         .order_by(TicketHistory.changed_at.desc())\
#         .all()


# # ==================== COMMENTS ====================
# @router.post("/{ticket_id}/comments")
# def add_comment(
#     ticket_id: int,
#     data: CommentRequest,
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()

#     if not ticket:
#         raise HTTPException(404, "Ticket not found")

#     comment = TicketComment(
#         ticket_id=ticket_id,
#         user_id=current_user.id,
#         comment_text=data.comment
#     )

#     db.add(comment)
#     db.commit()

#     # Create notification for ticket owner
#     if ticket.user_id != current_user.id:
#         notification = Notification(
#             user_id=ticket.user_id,
#             message=f"{current_user.full_name or current_user.email} commented on your ticket: '{ticket.issue_title}'",
#             is_read=False,
#             created_at=datetime.now()
#         )
#         db.add(notification)
#         db.commit()

#     return {"message": "Comment added successfully"}


# @router.get("/{ticket_id}/comments")
# def get_comments(
#     ticket_id: int,
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()

#     if not ticket:
#         raise HTTPException(404, "Ticket not found")

#     comments = db.query(TicketComment).filter(
#         TicketComment.ticket_id == ticket_id
#     ).order_by(TicketComment.created_at.desc()).all()

#     result = []
#     for comment in comments:
#         user = db.query(User).filter(User.id == comment.user_id).first()
#         result.append({
#             "id": comment.id,
#             "comment": comment.comment_text,
#             "user_name": user.full_name if user else "Unknown",
#             "user_email": user.email if user else "Unknown",
#             "created_at": comment.created_at
#         })

#     return result


# @router.get("/{ticket_id}/comments/count")
# def comments_count(
#     ticket_id: int,
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     count = db.query(TicketComment).filter(
#         TicketComment.ticket_id == ticket_id
#     ).count()
#     return {"comments_count": count} 

# 2nd code

# from fastapi import APIRouter, Depends, HTTPException
# from sqlalchemy.orm import Session
# from datetime import datetime
# from fastapi_app.core.database import get_db
# from fastapi_app.models.ticket import Ticket, DraftTicket, TicketAssignment, TicketComment
# from fastapi_app.models.user import User
# from fastapi.responses import FileResponse
# from fastapi_app.models.user_notification import Notification
# from fastapi_app.models.user_activity_log import UserActivityLog
# from fastapi_app.models.ticket_history import TicketHistory
# from fastapi_app.models.admin_notification import AdminNotification
# from fastapi_app.models.orchestration import OrchestrationLog
# from fastapi_app.models.department import Department
# from fastapi_app.models.project import Project
# from fastapi_app.routes.auth import get_current_user
# from fastapi import UploadFile, File, Form
# from pydantic import BaseModel
# from typing import Optional, List
# from typing import Literal
# import shutil
# import os

# router = APIRouter(prefix="/tickets", tags=["Ticket Management"])

# # ==================== SCHEMAS ====================
# class CommentRequest(BaseModel):
#     comment: str

# class StatusUpdate(BaseModel):
#     status: Literal["Pending", "InProgress", "Completed"] = "Pending"

# class DraftCreate(BaseModel):
#     department: Optional[str] = None
#     project: Optional[str] = None
#     priority: Optional[str] = None
#     issue_title: Optional[str] = None
#     description: Optional[str] = None
#     screenshot: Optional[str] = None

# class UserResponse(BaseModel):
#     id: int
#     email: str
#     role: str

#     class Config:
#         orm_mode = True

# # ==================== CREATE TICKET ====================
# @router.post("/")
# def create_ticket(
#     department: str = Form(...),
#     project: str = Form(...),
#     priority: str = Form(...),
#     issue_title: str = Form(...),
#     description: str = Form(...),
#     screenshot: UploadFile = File(None),
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user),
# ):
#     print("=" * 60)
#     print("CREATE TICKET API HIT")
#     print(f"CURRENT USER: {current_user.email} (ID: {current_user.id}, Role: {current_user.role})")
#     print(f"Department: {department}, Project: {project}")
#     print(f"Priority: {priority}, Title: {issue_title}")
#     print("=" * 60)

#     user_id = current_user.id  

#     # Verify department exists
#     dept = db.query(Department).filter(Department.department_name == department).first()
#     if not dept:
#         print(f"❌ Department '{department}' not found!")
#         raise HTTPException(status_code=404, detail=f"Department '{department}' not found")
    
#     # Verify project exists
#     proj = db.query(Project).filter(Project.name == project).first()
#     if not proj:
#         print(f"❌ Project '{project}' not found!")
#         raise HTTPException(status_code=404, detail=f"Project '{project}' not found")

#     # Save file if uploaded
#     file_path = None
#     stored_filename = None
#     if screenshot and screenshot.filename != "":
#         upload_dir = os.path.join("fastapi_app", "ticket_uploads")
#         os.makedirs(upload_dir, exist_ok=True)

#         timestamp = int(datetime.now().timestamp())
#         file_extension = screenshot.filename.split(".")[-1]
#         unique_filename = f"ticket_{user_id}_{timestamp}.{file_extension}"
#         file_path = os.path.join(upload_dir, unique_filename)

#         with open(file_path, "wb") as buffer:
#             shutil.copyfileobj(screenshot.file, buffer)

#         print(f"FILE SAVED AT: {file_path}")
#         stored_filename = unique_filename
#     else:
#         print("NO FILE UPLOADED")

#     # CREATE TICKET (without product)
#     new_ticket = Ticket(
#         user_id=user_id,
#         department=department,
#         project=project,
#         priority=priority,
#         issue_title=issue_title,
#         description=description,
#         screenshot=stored_filename,
#         status="Pending",
#         created_at=datetime.now(),
#         updated_at=datetime.now()
#     )
    
#     db.add(new_ticket)
#     db.commit()
#     db.refresh(new_ticket)
#     print(f"✅ Ticket #{new_ticket.id} created successfully in database")

#     # ========== AUTO ASSIGN ENGINEER - DEPARTMENT + PROJECT BASED ==========
#     assignment_created = False
#     assigned_engineer_name = None
#     assigned_engineer_id = None
    
#     try:
#         print("\n--- Starting Auto-Assignment Process ---")
#         print(f"Department: {department}")
#         print(f"Project: {project}")
#         print(f"Priority: {priority}")
        
#         # Get priority level mapping from department
#         priority_level_map = {
#             "low": dept.low_priority_level,
#             "medium": dept.medium_priority_level,
#             "high": dept.high_priority_level,
#             "critical": dept.high_priority_level
#         }
        
#         required_level = priority_level_map.get(priority.lower(), "Junior")
#         print(f"Required engineer level from department config: {required_level}")
        
#         # STEP 1: Find engineers from the SAME DEPARTMENT who handle this PROJECT
#         department_project_engineers = db.query(User).filter(
#             User.role == "Engineer",
#             User.department == department,
#             User.level == required_level,
#             User.project == project
#         ).all()
        
#         print(f"\n🔍 Found {len(department_project_engineers)} engineers in department '{department}' handling project '{project}' with level '{required_level}':")
#         for eng in department_project_engineers:
#             print(f"   - {eng.full_name} (ID: {eng.id}, Email: {eng.email})")
        
#         # STEP 2: If no engineers for this project, try any engineer in the department with required level
#         if not department_project_engineers:
#             print(f"\n⚠️ No engineers found handling project '{project}' in department '{department}' with level '{required_level}'")
#             department_project_engineers = db.query(User).filter(
#                 User.role == "Engineer",
#                 User.department == department,
#                 User.level == required_level
#             ).all()
            
#             if department_project_engineers:
#                 print(f"🔄 Found {len(department_project_engineers)} engineers in department '{department}' with level '{required_level}' (not project-specific)")
#                 for eng in department_project_engineers:
#                     print(f"   - {eng.full_name}")
        
#         # STEP 3: If still no engineers, try any level in same department
#         if not department_project_engineers:
#             print(f"\n⚠️ No engineers found in department '{department}' with level '{required_level}'")
#             department_project_engineers = db.query(User).filter(
#                 User.role == "Engineer",
#                 User.department == department
#             ).all()
            
#             if department_project_engineers:
#                 print(f"🔄 Found {len(department_project_engineers)} engineers in department '{department}' (any level)")
#                 for eng in department_project_engineers:
#                     print(f"   - {eng.full_name} (Level: {getattr(eng, 'level', 'N/A')})")
        
#         # STEP 4: If no engineers in department, try engineers from other departments
#         if not department_project_engineers:
#             print(f"\n⚠️ No engineers in department '{department}'. Looking for engineers from other departments...")
#             department_project_engineers = db.query(User).filter(
#                 User.role == "Engineer",
#                 User.level == required_level
#             ).all()
            
#             if department_project_engineers:
#                 print(f"🔄 Found {len(department_project_engineers)} engineers in other departments with level '{required_level}'")
#                 for eng in department_project_engineers:
#                     print(f"   - {eng.full_name} (Department: {getattr(eng, 'department', 'N/A')})")
        
#         # STEP 5: Final fallback - any engineer
#         if not department_project_engineers:
#             print(f"\n⚠️ No engineers found with required criteria. Falling back to any engineer...")
#             department_project_engineers = db.query(User).filter(
#                 User.role == "Engineer"
#             ).all()
            
#             if department_project_engineers:
#                 print(f"🔄 Found {len(department_project_engineers)} total engineers in system")
        
#         selected_engineer = None
        
#         # Pick engineer with LEAST active tickets (load balancing)
#         if department_project_engineers:
#             engineer_loads = []
#             for engineer in department_project_engineers:
#                 active_count = db.query(TicketAssignment).join(
#                     Ticket, Ticket.id == TicketAssignment.ticket_id
#                 ).filter(
#                     TicketAssignment.user_id == engineer.id,
#                     Ticket.status.in_(["Pending", "InProgress"])
#                 ).count()
                
#                 engineer_loads.append({
#                     "engineer": engineer,
#                     "active_count": active_count
#                 })
#                 print(f"   Engineer {engineer.full_name}: {active_count} active tickets")
            
#             # Sort by active count (lowest first)
#             engineer_loads.sort(key=lambda x: x["active_count"])
            
#             # Select the engineer with the FEWEST active tickets
#             selected_engineer = engineer_loads[0]["engineer"]
#             lowest_load = engineer_loads[0]["active_count"]
            
#             print(f"\n✅ Selected: {selected_engineer.full_name} (lowest load: {lowest_load} active tickets)")
#             print(f"   Department: {getattr(selected_engineer, 'department', 'N/A')}")
#             print(f"   Project: {getattr(selected_engineer, 'project', 'N/A')}")
#             print(f"   Level: {getattr(selected_engineer, 'level', 'N/A')}")
            
#             if lowest_load >= 5:
#                 print(f"   ⚠️ Warning: This engineer has {lowest_load} active tickets (high load)")
        
#         # Create assignment if engineer found
#         if selected_engineer:
#             current_load = db.query(TicketAssignment).join(
#                 Ticket, Ticket.id == TicketAssignment.ticket_id
#             ).filter(
#                 TicketAssignment.user_id == selected_engineer.id,
#                 Ticket.status.in_(["Pending", "InProgress"])
#             ).count()
            
#             assignment = TicketAssignment(
#                 ticket_id=new_ticket.id,
#                 user_id=selected_engineer.id,
#                 assigned_by=current_user.id,
#                 created_at=datetime.now()
#             )
#             db.add(assignment)
#             db.commit()
#             assignment_created = True
#             assigned_engineer_name = selected_engineer.full_name
#             assigned_engineer_id = selected_engineer.id
            
#             print(f"\n✅✅✅ SUCCESS: Ticket #{new_ticket.id} assigned to engineer {selected_engineer.full_name}")
#             print(f"   Department: {getattr(selected_engineer, 'department', 'N/A')}")
#             print(f"   Project: {getattr(selected_engineer, 'project', 'N/A')}")
#             print(f"   Active tickets: {current_load} → {current_load + 1}")
            
#             # Send notification to the assigned engineer
#             engineer_notification = Notification(
#                 user_id=selected_engineer.id,
#                 message=f"New ticket '#{new_ticket.id}' - '{issue_title}' has been assigned to you.\nDepartment: {department}\nProject: {project}\nPriority: {priority}",
#                 is_read=False,
#                 created_at=datetime.now()
#             )
#             db.add(engineer_notification)
#             db.commit()
#             print(f"📧 Notification sent to engineer {selected_engineer.full_name}")
#         else:
#             print(f"\n❌❌❌ FAILED: No suitable engineer found for assignment!")
#             print(f"   Department: {department}, Project: {project}, Required level: {required_level}")
            
#     except Exception as e:
#         print(f"\n❌ Auto-assignment failed with error: {str(e)}")
#         import traceback
#         traceback.print_exc()
#         db.rollback()
    
#     # ========== ORCHESTRATION LOG ==========
#     orch = OrchestrationLog(
#         workflow_name="Ticket Creation Workflow",
#         status="running",
#         progress=10
#     )
#     db.add(orch)
#     db.commit()
#     db.refresh(orch)
#     print(f"📋 Orchestration log created (ID: {orch.id})")

#     # ========== ADMIN NOTIFICATION ==========
#     admin_notification = AdminNotification(
#         title="New Ticket Created",
#         message=f"Ticket #{new_ticket.id} created by {current_user.full_name or current_user.email}\nDepartment: {department}\nProject: {project}",
#         category=department,
#         type="info"
#     )
#     db.add(admin_notification)
#     db.commit()
#     print(f"🔔 Admin notification sent")

#     # ========== USER ACTIVITY LOG ==========
#     log = UserActivityLog(
#         user_id=current_user.id,
#         ticket_id=new_ticket.id,
#         action_type="create",
#         description=f"Ticket '{issue_title}' created - Department: {department}, Project: {project}"
#     )
#     db.add(log)
#     db.commit()
#     print(f"📝 User activity logged")

#     # ========== USER NOTIFICATION ==========
#     user_notification = Notification(
#         user_id=current_user.id,
#         message=f"Your ticket '#{new_ticket.id}' - '{issue_title}' has been created successfully.\nDepartment: {department}\nProject: {project}\nAssigned to: {assigned_engineer_name or 'Awaiting assignment'}",
#         is_read=False,
#         created_at=datetime.now()
#     )
#     db.add(user_notification)
#     db.commit()
#     print(f"🔔 User notification sent to {current_user.email}")

#     # Update orchestration status
#     orch.status = "completed"
#     orch.progress = 100
#     orch.completed_at = datetime.utcnow()
#     db.commit()
#     print(f"✅ Orchestration workflow completed")

#     print("\n" + "=" * 60)
#     print(f"🎉 TICKET CREATION COMPLETE!")
#     print(f"   Ticket ID: {new_ticket.id}")
#     print(f"   Department: {department}")
#     print(f"   Project: {project}")
#     print(f"   Assigned: {'Yes - ' + assigned_engineer_name if assignment_created else 'No'}")
#     print("=" * 60)

#     return {
#         "message": "Ticket created successfully",
#         "ticket_id": new_ticket.id,
#         "department": department,
#         "project": project,
#         "assigned": assignment_created,
#         "assigned_to": assigned_engineer_name if assignment_created else None,
#         "assigned_to_id": assigned_engineer_id if assignment_created else None
#     }

# # ==================== GET ALL TICKETS ====================
# @router.get("/")
# def get_tickets(
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     # Super Admin sees all tickets
#     if current_user.role == "super_admin":
#         tickets = db.query(Ticket).order_by(
#             Ticket.created_at.desc()
#         ).all()

#     # Engineers see only assigned tickets
#     elif current_user.role == "Engineer":
#         assigned_ticket_ids = db.query(
#             TicketAssignment.ticket_id
#         ).filter(
#             TicketAssignment.user_id == current_user.id
#         ).all()

#         ticket_ids = [t.ticket_id for t in assigned_ticket_ids]

#         tickets = db.query(Ticket).filter(
#             Ticket.id.in_(ticket_ids)
#         ).order_by(
#             Ticket.created_at.desc()
#         ).all()

#     # Normal users see only tickets they created
#     else:
#         tickets = db.query(Ticket).filter(
#             Ticket.user_id == current_user.id
#         ).order_by(
#             Ticket.created_at.desc()
#         ).all()

#     result = []
#     for ticket in tickets:
#         creator = db.query(User).filter(User.id == ticket.user_id).first() if ticket.user_id else None
        
#         # Get assigned engineer for this ticket
#         assignment = db.query(TicketAssignment).filter(
#             TicketAssignment.ticket_id == ticket.id
#         ).first()
        
#         assigned_engineer = None
#         if assignment:
#             engineer = db.query(User).filter(User.id == assignment.user_id).first()
#             if engineer:
#                 assigned_engineer = {
#                     "id": engineer.id,
#                     "full_name": engineer.full_name,
#                     "email": engineer.email,
#                     "role": engineer.role,
#                     "level": getattr(engineer, 'level', None),
#                     "profile_picture": engineer.profile_picture if hasattr(engineer, 'profile_picture') else None
#                 }
        
#         # Get all assigned users
#         assignments = db.query(TicketAssignment).filter(
#             TicketAssignment.ticket_id == ticket.id
#         ).all()
        
#         assigned_users = []
#         for a in assignments:
#             user = db.query(User).filter(User.id == a.user_id).first()
#             if user:
#                 assigned_users.append({
#                     "id": user.id,
#                     "full_name": user.full_name,
#                     "email": user.email,
#                     "role": user.role,
#                 })
        
#         result.append({
#             "id": ticket.id,
#             "issue_title": ticket.issue_title,
#             "description": ticket.description,
#             "priority": ticket.priority,
#             "status": ticket.status,
#             "department": ticket.department,
#             "project": ticket.project,
#             "screenshot": ticket.screenshot,
#             "created_at": ticket.created_at,
#             "updated_at": ticket.updated_at,
#             "user_id": ticket.user_id,
#             "created_by_name": creator.full_name if creator else "Unknown User",
#             "created_by": {
#                 "id": creator.id if creator else None,
#                 "full_name": creator.full_name if creator else "Unknown User",
#                 "email": creator.email if creator else None,
#                 "role": creator.role if creator else None,
#             },
#             "assigned_engineer": assigned_engineer,
#             "assigned_users": assigned_users,
#             "has_attachment": ticket.screenshot is not None
#         })
    
#     return result



# # ==================== DRAFT ENDPOINTS ====================
# @router.get("/drafts")
# def get_drafts(
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     """Get all drafts for the current user"""
#     drafts = db.query(DraftTicket).filter(
#         DraftTicket.user_id == current_user.id
#     ).order_by(DraftTicket.updated_at.desc()).all()
    
#     result = []
#     for draft in drafts:
#         result.append({
#             "id": draft.id,
#             "department": draft.department,
#             "project": draft.project,
#             "priority": draft.priority,
#             "issue_title": draft.issue_title,
#             "description": draft.description,
#             "screenshot": draft.screenshot,
#             "created_at": draft.created_at,
#             "updated_at": draft.updated_at
#         })
    
#     return result

# @router.post("/drafts")
# def save_draft(
#     data: DraftCreate,
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     """Save a new draft for the current user"""
#     print("SAVE DRAFT API HIT")
#     print(f"User: {current_user.email} (ID: {current_user.id})")
#     print(f"Data: {data}")
    
#     try:
#         draft = DraftTicket(
#             user_id=current_user.id,
#             department=data.department,
#             project=data.project,
#             priority=data.priority,
#             issue_title=data.issue_title,
#             description=data.description,
#             screenshot=data.screenshot,
#             created_at=datetime.now(),
#             updated_at=datetime.now()
#         )
        
#         db.add(draft)
#         db.commit()
#         db.refresh(draft)
        
#         print(f"✅ Draft saved! ID: {draft.id}")
        
#         return {
#             "message": "Draft saved successfully",
#             "draft_id": draft.id,
#             "draft": {
#                 "id": draft.id,
#                 "department": draft.department,
#                 "project": draft.project,
#                 "priority": draft.priority,
#                 "issue_title": draft.issue_title,
#                 "description": draft.description,
#                 "screenshot": draft.screenshot,
#                 "created_at": draft.created_at,
#                 "updated_at": draft.updated_at
#             }
#         }
        
#     except Exception as e:
#         print(f"❌ Error saving draft: {str(e)}")
#         db.rollback()
#         raise HTTPException(status_code=500, detail=f"Failed to save draft: {str(e)}")

# @router.delete("/drafts/{draft_id}")
# def delete_draft(
#     draft_id: int, 
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     """Delete a draft (user must own it)"""
#     draft = db.query(DraftTicket).filter(
#         DraftTicket.id == draft_id,
#         DraftTicket.user_id == current_user.id
#     ).first()

#     if not draft:
#         raise HTTPException(status_code=404, detail="Draft not found or you don't have permission")

#     db.delete(draft)
#     db.commit()
    
#     return {"message": "Draft deleted successfully"}

# # recent
# @router.get("/recent")
# def get_recent_tickets(
#     db: Session = Depends(get_db),
#     current_user: User = Depends(get_current_user)
# ):
#     tickets = (
#         db.query(Ticket)
#         .filter(Ticket.user_id == current_user.id)
#         .order_by(Ticket.created_at.desc())
#         .limit(5)
#         .all()
#     )

#     return tickets

# # # ==================== GET SINGLE TICKET ====================
# # @router.get("/{ticket_id}")
# # def get_ticket(
# #     ticket_id: int,
# #     db: Session = Depends(get_db),
# #     current_user = Depends(get_current_user)
# # ):
# #     ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()

# #     if not ticket:
# #         raise HTTPException(status_code=404, detail="Ticket not found")

# #     creator = db.query(User).filter(User.id == ticket.user_id).first() if ticket.user_id else None
    
# #     assignment = db.query(TicketAssignment).filter(
# #         TicketAssignment.ticket_id == ticket_id
# #     ).first()
    
# #     assigned_engineer = None
# #     if assignment:
# #         engineer = db.query(User).filter(User.id == assignment.user_id).first()
# #         if engineer:
# #             assigned_engineer = {
# #                 "id": engineer.id,
# #                 "full_name": engineer.full_name,
# #                 "email": engineer.email,
# #                 "role": engineer.role,
# #                 "level": getattr(engineer, 'level', None),
# #             }

# #     return {
# #         "id": ticket.id,
# #         "issue_title": ticket.issue_title,
# #         "description": ticket.description,
# #         "priority": ticket.priority,
# #         "status": ticket.status,
# #         "department": ticket.department,
# #         "project": ticket.project,
# #         "screenshot": ticket.screenshot,
# #         "created_at": ticket.created_at,
# #         "updated_at": ticket.updated_at,
# #         "user_id": ticket.user_id,
# #         "created_by": {
# #             "id": creator.id if creator else None,
# #             "full_name": creator.full_name if creator else "Unknown User",
# #             "email": creator.email if creator else None,
# #             "role": creator.role if creator else None,
# #         },
# #         "assigned_engineer": assigned_engineer,
# #         "has_attachment": ticket.screenshot is not None
# #     }
# # ==================== GET SINGLE TICKET ====================
# @router.get("/{ticket_id}")
# def get_ticket(
#     ticket_id: int,
#     db: Session = Depends(get_db),
#     current_user=Depends(get_current_user)
# ):
#     ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()

#     if not ticket:
#         raise HTTPException(status_code=404, detail="Ticket not found")

#     creator = db.query(User).filter(
#         User.id == ticket.user_id
#     ).first() if ticket.user_id else None

#     assignment = db.query(TicketAssignment).filter(
#         TicketAssignment.ticket_id == ticket_id
#     ).first()

#     assigned_engineer = None

#     if assignment:
#         engineer = db.query(User).filter(
#             User.id == assignment.user_id
#         ).first()

#         if engineer:
#             assigned_engineer = {
#                 "id": engineer.id,
#                 "full_name": engineer.full_name,
#                 "email": engineer.email,
#                 "role": engineer.role,
#                 "level": getattr(engineer, "level", None),
#                 "profile_picture": engineer.profile_picture,   # ✅ ADD THIS
#             }

#     return {
#         "id": ticket.id,
#         "issue_title": ticket.issue_title,
#         "description": ticket.description,
#         "priority": ticket.priority,
#         "status": ticket.status,
#         "department": ticket.department,
#         "project": ticket.project,
#         "screenshot": ticket.screenshot,
#         "created_at": ticket.created_at,
#         "updated_at": ticket.updated_at,
#         "user_id": ticket.user_id,

#         "created_by": {
#             "id": creator.id if creator else None,
#             "full_name": creator.full_name if creator else "Unknown User",
#             "email": creator.email if creator else None,
#             "role": creator.role if creator else None,
#             "profile_picture": creator.profile_picture if creator else None,   # ✅ ADD THIS
#         },

#         "assigned_engineer": assigned_engineer,
#         "has_attachment": ticket.screenshot is not None
#     }

# # ==================== DELETE TICKET ====================
# @router.delete("/{ticket_id}")
# def delete_ticket(
#     ticket_id: int,
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()

#     if not ticket:
#         raise HTTPException(status_code=404, detail="Ticket not found")

#     # DELETE CHILD TABLE RECORDS FIRST
#     db.query(TicketHistory).filter(TicketHistory.ticket_id == ticket_id).delete()
#     db.query(TicketComment).filter(TicketComment.ticket_id == ticket_id).delete()
#     db.query(TicketAssignment).filter(TicketAssignment.ticket_id == ticket_id).delete()
#     db.query(UserActivityLog).filter(UserActivityLog.ticket_id == ticket_id).delete()

#     # DELETE MAIN TICKET
#     db.delete(ticket)
#     db.commit()

#     return {"message": "Ticket deleted successfully"}

# # ==================== GET TICKETS BY STATUS ====================
# @router.get("/pending")
# def get_pending_tickets(
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     tickets = db.query(Ticket).filter(Ticket.status == "Pending").order_by(Ticket.created_at.desc()).all()
#     result = []
#     for ticket in tickets:
#         creator = db.query(User).filter(User.id == ticket.user_id).first() if ticket.user_id else None
#         result.append({
#             "id": ticket.id,
#             "issue_title": ticket.issue_title,
#             "priority": ticket.priority,
#             "status": ticket.status,
#             "department": ticket.department,
#             "project": ticket.project,
#             "created_at": ticket.created_at,
#             "created_by_name": creator.full_name if creator else "Unknown User"
#         })
#     return result

# @router.get("/inprogress")
# def get_inprogress_tickets(
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     tickets = db.query(Ticket).filter(Ticket.status == "InProgress").order_by(Ticket.created_at.desc()).all()
#     result = []
#     for ticket in tickets:
#         creator = db.query(User).filter(User.id == ticket.user_id).first() if ticket.user_id else None
#         result.append({
#             "id": ticket.id,
#             "issue_title": ticket.issue_title,
#             "priority": ticket.priority,
#             "status": ticket.status,
#             "department": ticket.department,
#             "project": ticket.project,
#             "created_at": ticket.created_at,
#             "created_by_name": creator.full_name if creator else "Unknown User"
#         })
#     return result

# @router.get("/completed")
# def get_completed_tickets(
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     tickets = db.query(Ticket).filter(Ticket.status == "Completed").order_by(Ticket.created_at.desc()).all()
#     result = []
#     for ticket in tickets:
#         creator = db.query(User).filter(User.id == ticket.user_id).first() if ticket.user_id else None
#         result.append({
#             "id": ticket.id,
#             "issue_title": ticket.issue_title,
#             "priority": ticket.priority,
#             "status": ticket.status,
#             "department": ticket.department,
#             "project": ticket.project,
#             "created_at": ticket.created_at,
#             "created_by_name": creator.full_name if creator else "Unknown User"
#         })
#     return result

# # ==================== DOWNLOAD ATTACHMENT ====================
# @router.get("/{ticket_id}/download")
# def download_attachment(
#     ticket_id: int,
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    
#     if not ticket or not ticket.screenshot:
#         raise HTTPException(status_code=404, detail="File not found")
    
#     file_path = os.path.join("fastapi_app", "ticket_uploads", ticket.screenshot)
    
#     if not os.path.exists(file_path):
#         raise HTTPException(status_code=404, detail="File not found")
    
#     return FileResponse(
#         path=file_path,
#         filename=ticket.screenshot,
#         media_type='application/octet-stream',
#         headers={
#             "Content-Disposition": f"attachment; filename={ticket.screenshot}"
#         }
#     )

# # ==================== TICKET COUNTS ====================
# @router.get("/tickets-count")
# def get_ticket_counts(
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     pending = db.query(Ticket).filter(Ticket.status == "Pending").count()
#     inprogress = db.query(Ticket).filter(Ticket.status == "InProgress").count()
#     completed = db.query(Ticket).filter(Ticket.status == "Completed").count()
#     total = db.query(Ticket).count()

#     return {
#         "pending": pending,
#         "inprogress": inprogress,
#         "completed": completed,
#         "total": total
#     }

# # ==================== UPDATE TICKET ====================
# @router.put("/{ticket_id}")
# def update_ticket(
#     ticket_id: int,
#     issue_title: str = None,
#     description: str = None,
#     priority: str = None,
#     status: str = None,
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()

#     if not ticket:
#         raise HTTPException(status_code=404, detail="Ticket not found")

#     # OLD VALUES
#     old_status = ticket.status
#     old_priority = ticket.priority
#     old_description = ticket.description
#     old_title = ticket.issue_title

#     # UPDATE
#     if issue_title:
#         ticket.issue_title = issue_title
#     if description:
#         ticket.description = description
#     if priority:
#         ticket.priority = priority
#     if status:
#         valid_status = ["Pending", "InProgress", "Completed"]
#         if status not in valid_status:
#             raise HTTPException(status_code=400, detail="Invalid status")
#         ticket.status = status

#     db.commit()
#     db.refresh(ticket)

#     # HISTORY LOGS
#     if status and old_status != ticket.status:
#         db.add(TicketHistory(
#             ticket_id=ticket.id,
#             changed_by=current_user.id,
#             field_changed="status",
#             old_value=old_status,
#             new_value=ticket.status
#         ))

#     if priority and old_priority != ticket.priority:
#         db.add(TicketHistory(
#             ticket_id=ticket.id,
#             changed_by=current_user.id,
#             field_changed="priority",
#             old_value=old_priority,
#             new_value=ticket.priority
#         ))

#     if description and old_description != ticket.description:
#         db.add(TicketHistory(
#             ticket_id=ticket.id,
#             changed_by=current_user.id,
#             field_changed="description",
#             old_value=old_description,
#             new_value=ticket.description
#         ))

#     if issue_title and old_title != ticket.issue_title:
#         db.add(TicketHistory(
#             ticket_id=ticket.id,
#             changed_by=current_user.id,
#             field_changed="issue_title",
#             old_value=old_title,
#             new_value=ticket.issue_title
#         ))

#     db.commit()

#     return {"message": "Ticket updated successfully"}

# # ==================== COMMENTS ====================
# @router.post("/{ticket_id}/comments")
# def add_comment(
#     ticket_id: int,
#     data: CommentRequest,
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()

#     if not ticket:
#         raise HTTPException(404, "Ticket not found")

#     comment = TicketComment(
#         ticket_id=ticket_id,
#         user_id=current_user.id,
#         comment_text=data.comment
#     )

#     db.add(comment)
#     db.commit()

#     # Create notification for ticket owner
#     if ticket.user_id != current_user.id:
#         notification = Notification(
#             user_id=ticket.user_id,
#             message=f"{current_user.full_name or current_user.email} commented on your ticket: '{ticket.issue_title}'",
#             is_read=False,
#             created_at=datetime.now()
#         )
#         db.add(notification)
#         db.commit()

#     return {"message": "Comment added successfully"}

# @router.get("/{ticket_id}/comments")
# def get_comments(
#     ticket_id: int,
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()

#     if not ticket:
#         raise HTTPException(404, "Ticket not found")

#     comments = db.query(TicketComment).filter(
#         TicketComment.ticket_id == ticket_id
#     ).order_by(TicketComment.created_at.desc()).all()

#     result = []
#     for comment in comments:
#         user = db.query(User).filter(User.id == comment.user_id).first()
#         result.append({
#             "id": comment.id,
#             "comment": comment.comment_text,
#             "user_name": user.full_name if user else "Unknown",
#             "user_email": user.email if user else "Unknown",
#             "user_image": user.profile_picture if user else None,
#             "created_at": comment.created_at
#         })

#     return result

# @router.get("/{ticket_id}/comments/count")
# def comments_count(
#     ticket_id: int,
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     count = db.query(TicketComment).filter(
#         TicketComment.ticket_id == ticket_id
#     ).count()
#     return {"comments_count": count}

# # ==================== ASSIGN USERS TO TICKET ====================
# @router.post("/{ticket_id}/assign")
# def assign_users(
#     ticket_id: int,
#     user_ids: List[int],
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()

#     if not ticket:
#         raise HTTPException(status_code=404, detail="Ticket not found")

#     for uid in user_ids:
#         user = db.query(User).filter(User.id == uid).first()
#         if not user:
#             raise HTTPException(status_code=404, detail=f"User {uid} not found")

#         assignment = TicketAssignment(
#             ticket_id=ticket_id,
#             user_id=uid,
#             assigned_by=current_user.id
#         )
#         db.add(assignment)

#     db.commit()
#     return {"message": "Users assigned successfully"}

# # ==================== GET ASSIGNED USERS ====================
# @router.get("/{ticket_id}/assigned-users")
# def get_assigned_users(
#     ticket_id: int,
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     assignments = db.query(TicketAssignment).filter(
#         TicketAssignment.ticket_id == ticket_id
#     ).all()

#     result = []
#     for a in assignments:
#         user = db.query(User).filter(User.id == a.user_id).first()
#         if user:
#             result.append({
#                 "user_id": user.id,
#                 "email": user.email,
#                 "full_name": user.full_name,
#                 "assigned_at": a.created_at
#             })

#     return result

# # ==================== REMOVE ASSIGNMENT ====================
# @router.delete("/{ticket_id}/assign/{user_id}")
# def remove_assignment(
#     ticket_id: int,
#     user_id: int,
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     assignment = db.query(TicketAssignment).filter(
#         TicketAssignment.ticket_id == ticket_id,
#         TicketAssignment.user_id == user_id
#     ).first()

#     if not assignment:
#         raise HTTPException(404, "Assignment not found")

#     db.delete(assignment)

#     log = UserActivityLog(
#         user_id=current_user.id,
#         ticket_id=ticket_id,
#         action_type="unassign",
#         description=f"User {user_id} removed from ticket"
#     )
#     db.add(log)
#     db.commit()

#     return {"message": "User removed from ticket"}

# # ==================== TICKET HISTORY ====================
# @router.get("/{ticket_id}/history")
# def get_ticket_history(
#     ticket_id: int,
#     db: Session = Depends(get_db),
#     current_user = Depends(get_current_user)
# ):
#     return db.query(TicketHistory)\
#         .filter(TicketHistory.ticket_id == ticket_id)\
#         .order_by(TicketHistory.changed_at.desc())\
#         .all()
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
from fastapi_app.core.database import get_db
from fastapi_app.models.ticket import Ticket, DraftTicket, TicketAssignment, TicketComment
from fastapi_app.models.user import User
from fastapi.responses import FileResponse
from fastapi_app.models.user_notification import Notification
from fastapi_app.models.user_activity_log import UserActivityLog
from fastapi_app.models.ticket_history import TicketHistory
from fastapi_app.models.admin_notification import AdminNotification
from fastapi_app.models.orchestration import OrchestrationLog
from fastapi_app.models.department import Department
from fastapi_app.models.project import Project
from fastapi_app.models.project_team import ProjectTeam 
from fastapi_app.models.team import Team  
from fastapi_app.models.team_member import TeamMember  
from fastapi_app.routes.auth import get_current_user
from fastapi import UploadFile, File, Form
from pydantic import BaseModel
from typing import Optional, List
from typing import Literal
import shutil
import os
import traceback

router = APIRouter(prefix="/tickets", tags=["Ticket Management"])

# ==================== SCHEMAS ====================
class CommentRequest(BaseModel):
    comment: str

class StatusUpdate(BaseModel):
    status: Literal["Pending", "InProgress", "Completed"] = "Pending"

class DraftCreate(BaseModel):
    department: Optional[str] = None
    project: Optional[str] = None
    priority: Optional[str] = None
    issue_title: Optional[str] = None
    description: Optional[str] = None
    screenshot: Optional[str] = None

class UserResponse(BaseModel):
    id: int
    email: str
    role: str

    class Config:
        orm_mode = True

class TicketCreate(BaseModel):
    department: str 
    project: str  
    priority: str
    issue_title: str
    description: str

# ==================== CREATE TICKET ====================
@router.post("/")
def create_ticket(
    department: str = Form(...),
    project: str = Form(...),
    priority: str = Form(...),
    issue_title: str = Form(...),
    description: str = Form(...),
    screenshot: UploadFile = File(None),
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user),
):
    print("=" * 60)
    print("CREATE TICKET API HIT")
    print(f"CURRENT USER: {current_user.email} (ID: {current_user.id}, Role: {current_user.role})")
    print(f"Department: {department}, Project: {project}")
    print(f"Priority: {priority}, Title: {issue_title}")
    print("=" * 60)

    user_id = current_user.id  

    # Verify department exists
    dept = db.query(Department).filter(Department.department_name == department).first()
    if not dept:
        print(f"❌ Department '{department}' not found!")
        raise HTTPException(status_code=404, detail=f"Department '{department}' not found")
    
    # Verify project exists
    proj = db.query(Project).filter(Project.name == project).first()
    if not proj:
        print(f"❌ Project '{project}' not found!")
        raise HTTPException(status_code=404, detail=f"Project '{project}' not found")

    # Save file if uploaded
    file_path = None
    stored_filename = None
    if screenshot and screenshot.filename != "":
        upload_dir = os.path.join("fastapi_app", "ticket_uploads")
        os.makedirs(upload_dir, exist_ok=True)

        timestamp = int(datetime.now().timestamp())
        file_extension = screenshot.filename.split(".")[-1]
        unique_filename = f"ticket_{user_id}_{timestamp}.{file_extension}"
        file_path = os.path.join(upload_dir, unique_filename)

        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(screenshot.file, buffer)

        print(f"FILE SAVED AT: {file_path}")
        stored_filename = unique_filename
    else:
        print("NO FILE UPLOADED")

    # CREATE TICKET
    new_ticket = Ticket(
        user_id=user_id,
        department=department,
        project=project,
        priority=priority,
        issue_title=issue_title,
        description=description,
        screenshot=stored_filename,
        status="Pending",
        created_at=datetime.now(),
        updated_at=datetime.now()
    )
    
    db.add(new_ticket)
    db.commit()
    db.refresh(new_ticket)
    print(f"✅ Ticket #{new_ticket.id} created successfully in database")

    # ========== AUTO ASSIGN ENGINEER - EXACT WORKFLOW ==========
    assignment_created = False
    assigned_engineer_name = None
    assigned_engineer_id = None

    try:
        print("\n" + "=" * 60)
        print("🔍 STARTING AUTO-ASSIGNMENT PROCESS")
        print(f"📌 Ticket Details:")
        print(f"   - Project: {project}")
        print(f"   - Department: {department}")
        print(f"   - Priority: {priority}")
        print("=" * 60)
        
        # STEP 1: Find the Team assigned to that Project
        print("\n📌 STEP 1: Finding Team assigned to Project...")
        project_obj = db.query(Project).filter(Project.name == project).first()
        
        if not project_obj:
            print(f"❌ Project '{project}' not found!")
        else:
            project_team = db.query(ProjectTeam).filter(
                ProjectTeam.project_id == project_obj.id
            ).first()
            
            if not project_team:
                print(f"⚠️ No team assigned to project '{project}'")
                print("❌ Cannot assign ticket - no team found")
            else:
                team_id = project_team.team_id
                team = db.query(Team).filter(Team.id == team_id).first()
                print(f"✅ Found Team: '{team.team_name}' (ID: {team_id})")
                
                # STEP 2: Within that Team, find members belonging to the same Department
                print(f"\n📌 STEP 2: Finding members in Team '{team.team_name}' with Department: {department}...")
                
                # Get all team member IDs
                team_members = db.query(TeamMember).filter(
                    TeamMember.team_id == team_id
                ).all()
                team_member_ids = [tm.user_id for tm in team_members]
                
                if not team_member_ids:
                    print(f"⚠️ No members found in team '{team.team_name}'")
                else:
                    # Filter by department
                    dept_members = db.query(User).filter(
                        User.id.in_(team_member_ids),
                        User.department == department
                    ).all()
                    
                    print(f"✅ Found {len(dept_members)} members in Team with Department: {department}")
                    for member in dept_members:
                        print(f"   - {member.full_name} (Level: {getattr(member, 'level', 'N/A')}, Role: {member.role})")
                    
                    if not dept_members:
                        print(f"⚠️ No members found in team with department: {department}")
                        print("❌ Cannot assign ticket - no matching department members")
                    else:
                        # STEP 3: Based on Priority - Low/Medium → Junior, High/Critical → Senior
                        print(f"\n📌 STEP 3: Determining required level based on Priority: {priority}")
                        
                        # Priority to level mapping
                        if priority.lower() in ["low", "medium"]:
                            required_level = "Junior"
                            print(f"   → Priority '{priority}' → Required Level: JUNIOR")
                        elif priority.lower() in ["high", "critical"]:
                            required_level = "Senior"
                            print(f"   → Priority '{priority}' → Required Level: SENIOR")
                        else:
                            required_level = "Junior"  # Default
                            print(f"   → Unknown priority '{priority}', defaulting to JUNIOR")
                        
                        # Filter by level
                        level_filtered = [
                            user for user in dept_members 
                            if getattr(user, 'level', 'Junior') == required_level
                        ]
                        
                        print(f"\n📌 Filtering by Level: {required_level}")
                        print(f"   → Found {len(level_filtered)} {required_level} members")
                        
                        # If no members at required level, fallback to any level in department
                        if not level_filtered:
                            print(f"⚠️ No {required_level} members found in department, falling back to any level")
                            level_filtered = dept_members
                        
                        if level_filtered:
                            # Load balancing: pick engineer with least active tickets
                            print(f"\n📌 Load balancing: Finding engineer with least active tickets...")
                            
                            engineer_loads = []
                            for engineer in level_filtered:
                                active_count = db.query(TicketAssignment).join(
                                    Ticket, Ticket.id == TicketAssignment.ticket_id
                                ).filter(
                                    TicketAssignment.user_id == engineer.id,
                                    Ticket.status.in_(["Pending", "InProgress"])
                                ).count()
                                
                                engineer_loads.append({
                                    "engineer": engineer,
                                    "active_count": active_count
                                })
                                
                                print(f"   - {engineer.full_name}: {active_count} active tickets")
                            
                            # Sort by active count (ascending)
                            engineer_loads.sort(key=lambda x: x["active_count"])
                            selected_engineer = engineer_loads[0]["engineer"]
                            
                            print(f"\n✅ SELECTED: {selected_engineer.full_name} with {engineer_loads[0]['active_count']} active tickets")
                            
                            # Create assignment
                            assignment = TicketAssignment(
                                ticket_id=new_ticket.id,
                                user_id=selected_engineer.id,
                                assigned_by=current_user.id,
                                created_at=datetime.now()
                            )
                            db.add(assignment)
                            db.commit()
                            assignment_created = True
                            assigned_engineer_name = selected_engineer.full_name
                            assigned_engineer_id = selected_engineer.id
                            
                            print(f"\n✅ Ticket #{new_ticket.id} ASSIGNED to {selected_engineer.full_name}")
                            print(f"   └─ Team: {team.team_name}")
                            print(f"   └─ Department: {department}")
                            print(f"   └─ Priority: {priority} → Level: {required_level}")
                            
                            # Send notification to assigned engineer
                            engineer_notification = Notification(
                                user_id=selected_engineer.id,
                                message=f"New ticket '#{new_ticket.id}' - '{issue_title}' has been assigned to you.\nDepartment: {department}\nProject: {project}\nPriority: {priority}",
                                is_read=False,
                                created_at=datetime.now()
                            )
                            db.add(engineer_notification)
                            db.commit()
                            print(f"🔔 Notification sent to {selected_engineer.full_name}")
                        else:
                            print(f"❌ No suitable engineers found after filtering")
                            print("   └─ Available members in department:", [u.full_name for u in dept_members])
                
                if not assignment_created:
                    print("\n⚠️ AUTO-ASSIGNMENT FAILED - No suitable engineer found")
                    print("   Possible reasons:")
                    print("   - No team assigned to project")
                    print("   - No team members in the department")
                    print("   - No engineers with required level")
                    print("   - All engineers have max ticket load")
                    
    except Exception as e:
        print(f"\n❌ Auto-assignment failed with error: {str(e)}")
        traceback.print_exc()
        db.rollback()
    
    # ========== ORCHESTRATION LOG ==========
    orch = OrchestrationLog(
        workflow_name="Ticket Creation Workflow",
        status="running",
        progress=10
    )
    db.add(orch)
    db.commit()
    db.refresh(orch)
    print(f"📋 Orchestration log created (ID: {orch.id})")

    # ========== ADMIN NOTIFICATION ==========
    admin_notification = AdminNotification(
        title="New Ticket Created",
        message=f"Ticket #{new_ticket.id} created by {current_user.full_name or current_user.email}\nDepartment: {department}\nProject: {project}",
        category=department,
        type="info"
    )
    db.add(admin_notification)
    db.commit()
    print(f"🔔 Admin notification sent")

    # ========== USER ACTIVITY LOG ==========
    log = UserActivityLog(
        user_id=current_user.id,
        ticket_id=new_ticket.id,
        action_type="create",
        description=f"Ticket '{issue_title}' created - Department: {department}, Project: {project}"
    )
    db.add(log)
    db.commit()
    print(f"📝 User activity logged")

    # ========== USER NOTIFICATION ==========
    try:
        user_notification = Notification(
            user_id=current_user.id,
            message=f"Your ticket '#{new_ticket.id}' - '{issue_title}' has been created successfully.\nDepartment: {department}\nProject: {project}\nAssigned to: {assigned_engineer_name or 'Awaiting assignment'}",
            is_read=False,
            created_at=datetime.now()
        )
        db.add(user_notification)
        db.commit()
        print(f"🔔 User notification sent to {current_user.email}")
    except Exception as e:
        print(f"⚠️ Notification skipped: {str(e)}")

    # Update orchestration status
    orch.status = "completed"
    orch.progress = 100
    orch.completed_at = datetime.utcnow()
    db.commit()
    print(f"✅ Orchestration workflow completed")

    print("\n" + "=" * 60)
    print(f"🎉 TICKET CREATION COMPLETE!")
    print(f"   Ticket ID: {new_ticket.id}")
    print(f"   Department: {department}")
    print(f"   Project: {project}")
    print(f"   Assigned: {'Yes - ' + assigned_engineer_name if assignment_created else 'No'}")
    print("=" * 60)

    return {
        "message": "Ticket created successfully",
        "ticket_id": new_ticket.id,
        "department": department,
        "project": project,
        "assigned": assignment_created,
        "assigned_to": assigned_engineer_name if assignment_created else None,
        "assigned_to_id": assigned_engineer_id if assignment_created else None
    }

# ==================== GET ALL TICKETS ====================
@router.get("/")
def get_tickets(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    # Super Admin sees all tickets
    if current_user.role == "super_admin":
        tickets = db.query(Ticket).order_by(
            Ticket.created_at.desc()
        ).all()

    # Engineers see only assigned tickets
    elif current_user.role == "Engineer":
        assigned_ticket_ids = db.query(
            TicketAssignment.ticket_id
        ).filter(
            TicketAssignment.user_id == current_user.id
        ).all()

        ticket_ids = [t.ticket_id for t in assigned_ticket_ids]

        tickets = db.query(Ticket).filter(
            Ticket.id.in_(ticket_ids)
        ).order_by(
            Ticket.created_at.desc()
        ).all()

    # Normal users see only tickets they created
    else:
        tickets = db.query(Ticket).filter(
            Ticket.user_id == current_user.id
        ).order_by(
            Ticket.created_at.desc()
        ).all()

    result = []
    for ticket in tickets:
        creator = db.query(User).filter(User.id == ticket.user_id).first() if ticket.user_id else None
        
        # Get assigned engineer for this ticket
        assignment = db.query(TicketAssignment).filter(
            TicketAssignment.ticket_id == ticket.id
        ).first()
        
        assigned_engineer = None
        if assignment:
            engineer = db.query(User).filter(User.id == assignment.user_id).first()
            if engineer:
                assigned_engineer = {
                    "id": engineer.id,
                    "full_name": engineer.full_name,
                    "email": engineer.email,
                    "role": engineer.role,
                    "level": getattr(engineer, 'level', None),
                    "profile_picture": engineer.profile_picture if hasattr(engineer, 'profile_picture') else None
                }
        
        # Get all assigned users
        assignments = db.query(TicketAssignment).filter(
            TicketAssignment.ticket_id == ticket.id
        ).all()
        
        assigned_users = []
        for a in assignments:
            user = db.query(User).filter(User.id == a.user_id).first()
            if user:
                assigned_users.append({
                    "id": user.id,
                    "full_name": user.full_name,
                    "email": user.email,
                    "role": user.role,
                })
        
        result.append({
            "id": ticket.id,
            "issue_title": ticket.issue_title,
            "description": ticket.description,
            "priority": ticket.priority,
            "status": ticket.status,
            "department": ticket.department,
            "project": ticket.project,
            "screenshot": ticket.screenshot,
            "created_at": ticket.created_at,
            "updated_at": ticket.updated_at,
            "user_id": ticket.user_id,
            "created_by_name": creator.full_name if creator else "Unknown User",
            "created_by": {
                "id": creator.id if creator else None,
                "full_name": creator.full_name if creator else "Unknown User",
                "email": creator.email if creator else None,
                "role": creator.role if creator else None,
                "profile_picture": creator.profile_picture if creator else None,
            },
            "assigned_engineer": assigned_engineer,
            "assigned_users": assigned_users,
            "has_attachment": ticket.screenshot is not None
        })
    
    return result

# ==================== GET RECENT TICKETS ====================
@router.get("/recent")
def get_recent_tickets(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    tickets = (
        db.query(Ticket)
        .filter(Ticket.user_id == current_user.id)
        .order_by(Ticket.created_at.desc())
        .limit(5)
        .all()
    )

    result = []
    for ticket in tickets:
        creator = db.query(User).filter(User.id == ticket.user_id).first() if ticket.user_id else None
        result.append({
            "id": ticket.id,
            "issue_title": ticket.issue_title,
            "description": ticket.description,
            "priority": ticket.priority,
            "status": ticket.status,
            "department": ticket.department,
            "project": ticket.project,
            "screenshot": ticket.screenshot,
            "created_at": ticket.created_at,
            "updated_at": ticket.updated_at,
            "user_id": ticket.user_id,
            "created_by_name": creator.full_name if creator else "Unknown User"
        })
    
    return result

# ==================== DRAFT ENDPOINTS ====================
@router.get("/drafts")
def get_drafts(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Get all drafts for the current user"""
    try:
        if not current_user:
            raise HTTPException(status_code=401, detail="User not authenticated")
            
        drafts = db.query(DraftTicket).filter(
            DraftTicket.user_id == current_user.id
        ).order_by(DraftTicket.updated_at.desc()).all()
        
        result = []
        for draft in drafts:
            result.append({
                "id": draft.id,
                "department": draft.department,
                "project": draft.project,
                "priority": draft.priority,
                "issue_title": draft.issue_title,
                "description": draft.description,
                "screenshot": draft.screenshot,
                "created_at": draft.created_at,
                "updated_at": draft.updated_at
            })
        
        return result
    except Exception as e:
        print(f"Error fetching drafts: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/drafts")
def save_draft(
    data: DraftCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Save a new draft for the current user"""
    print("SAVE DRAFT API HIT")
    print(f"User: {current_user.email} (ID: {current_user.id})")
    
    try:
        draft = DraftTicket(
            user_id=current_user.id,
            department=data.department,
            project=data.project,
            priority=data.priority,
            issue_title=data.issue_title,
            description=data.description,
            screenshot=data.screenshot,
            created_at=datetime.now(),
            updated_at=datetime.now()
        )
        
        db.add(draft)
        db.commit()
        db.refresh(draft)
        
        print(f"✅ Draft saved! ID: {draft.id}")
        
        return {
            "message": "Draft saved successfully",
            "draft_id": draft.id,
            "draft": {
                "id": draft.id,
                "department": draft.department,
                "project": draft.project,
                "priority": draft.priority,
                "issue_title": draft.issue_title,
                "description": draft.description,
                "screenshot": draft.screenshot,
                "created_at": draft.created_at,
                "updated_at": draft.updated_at
            }
        }
        
    except Exception as e:
        print(f"❌ Error saving draft: {str(e)}")
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to save draft: {str(e)}")

@router.put("/drafts/{draft_id}")
def update_draft(
    draft_id: int, 
    data: DraftCreate, 
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Update an existing draft (user must own it)"""
    try:
        draft = db.query(DraftTicket).filter(
            DraftTicket.id == draft_id,
            DraftTicket.user_id == current_user.id
        ).first()

        if not draft:
            raise HTTPException(status_code=404, detail="Draft not found or you don't have permission")

        # Update fields if provided
        if data.department is not None:
            draft.department = data.department
        if data.project is not None:
            draft.project = data.project
        if data.priority is not None:
            draft.priority = data.priority
        if data.issue_title is not None:
            draft.issue_title = data.issue_title
        if data.description is not None:
            draft.description = data.description
        if data.screenshot is not None:
            draft.screenshot = data.screenshot
        
        draft.updated_at = datetime.now()

        db.commit()
        db.refresh(draft)
        
        return {
            "message": "Draft updated successfully",
            "draft": {
                "id": draft.id,
                "department": draft.department,
                "project": draft.project,
                "priority": draft.priority,
                "issue_title": draft.issue_title,
                "description": draft.description,
                "screenshot": draft.screenshot,
                "updated_at": draft.updated_at
            }
        }
    except Exception as e:
        print(f"❌ Error updating draft: {str(e)}")
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to update draft: {str(e)}")

@router.delete("/drafts/{draft_id}")
def delete_draft(
    draft_id: int, 
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Delete a draft (user must own it)"""
    try:
        draft = db.query(DraftTicket).filter(
            DraftTicket.id == draft_id,
            DraftTicket.user_id == current_user.id
        ).first()

        if not draft:
            raise HTTPException(status_code=404, detail="Draft not found or you don't have permission")

        db.delete(draft)
        db.commit()
        
        return {"message": "Draft deleted successfully"}
    except Exception as e:
        print(f"❌ Error deleting draft: {str(e)}")
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to delete draft: {str(e)}")

@router.post("/drafts/{draft_id}/submit")
def submit_draft(
    draft_id: int, 
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    """Submit a draft as a new ticket (user must own it)"""
    try:
        draft = db.query(DraftTicket).filter(
            DraftTicket.id == draft_id,
            DraftTicket.user_id == current_user.id
        ).first()

        if not draft:
            raise HTTPException(status_code=404, detail="Draft not found or you don't have permission")

        # Create ticket from draft
        ticket = Ticket(
            user_id=current_user.id, 
            department=draft.department,
            project=draft.project,
            priority=draft.priority,
            issue_title=draft.issue_title,
            description=draft.description,
            screenshot=draft.screenshot,
            status="Pending",
            created_at=datetime.now(),
            updated_at=datetime.now()
        )

        db.add(ticket)
        db.commit()
        db.refresh(ticket)

        # Delete the draft after submission
        db.delete(draft)
        db.commit()

        return {
            "message": "Draft submitted successfully",
            "ticket_id": ticket.id,
            "ticket": {
                "id": ticket.id,
                "department": ticket.department,
                "project": ticket.project,
                "priority": ticket.priority,
                "issue_title": ticket.issue_title,
                "description": ticket.description,
                "screenshot": ticket.screenshot,
                "status": ticket.status,
                "created_at": ticket.created_at
            }
        }
    except Exception as e:
        print(f"❌ Error submitting draft: {str(e)}")
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to submit draft: {str(e)}")

# ==================== GET SINGLE TICKET ====================
@router.get("/{ticket_id}")
def get_ticket(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()

    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")

    creator = db.query(User).filter(User.id == ticket.user_id).first() if ticket.user_id else None
    
    assignment = db.query(TicketAssignment).filter(
        TicketAssignment.ticket_id == ticket_id
    ).first()
    
    assigned_engineer = None
    if assignment:
        engineer = db.query(User).filter(User.id == assignment.user_id).first()
        if engineer:
            assigned_engineer = {
                "id": engineer.id,
                "full_name": engineer.full_name,
                "email": engineer.email,
                "role": engineer.role,
                "level": getattr(engineer, 'level', None),
                "profile_picture": engineer.profile_picture if hasattr(engineer, 'profile_picture') else None,
            }

    return {
        "id": ticket.id,
        "issue_title": ticket.issue_title,
        "description": ticket.description,
        "priority": ticket.priority,
        "status": ticket.status,
        "department": ticket.department,
        "project": ticket.project,
        "screenshot": ticket.screenshot,
        "created_at": ticket.created_at,
        "updated_at": ticket.updated_at,
        "user_id": ticket.user_id,
        "created_by": {
            "id": creator.id if creator else None,
            "full_name": creator.full_name if creator else "Unknown User",
            "email": creator.email if creator else None,
            "role": creator.role if creator else None,
            "profile_picture": creator.profile_picture if creator else None,
        },
        "assigned_engineer": assigned_engineer,
        "has_attachment": ticket.screenshot is not None
    }

# ==================== DELETE TICKET ====================
@router.delete("/{ticket_id}")
def delete_ticket(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()

    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")

    # DELETE CHILD TABLE RECORDS FIRST
    db.query(TicketHistory).filter(TicketHistory.ticket_id == ticket_id).delete()
    db.query(TicketComment).filter(TicketComment.ticket_id == ticket_id).delete()
    db.query(TicketAssignment).filter(TicketAssignment.ticket_id == ticket_id).delete()
    db.query(UserActivityLog).filter(UserActivityLog.ticket_id == ticket_id).delete()

    # DELETE MAIN TICKET
    db.delete(ticket)
    db.commit()

    return {"message": "Ticket deleted successfully"}

# ==================== GET TICKETS BY STATUS ====================
@router.get("/pending")
def get_pending_tickets(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    tickets = db.query(Ticket).filter(Ticket.status == "Pending").order_by(Ticket.created_at.desc()).all()
    result = []
    for ticket in tickets:
        creator = db.query(User).filter(User.id == ticket.user_id).first() if ticket.user_id else None
        result.append({
            "id": ticket.id,
            "issue_title": ticket.issue_title,
            "priority": ticket.priority,
            "status": ticket.status,
            "department": ticket.department,
            "project": ticket.project,
            "created_at": ticket.created_at,
            "created_by_name": creator.full_name if creator else "Unknown User"
        })
    return result

@router.get("/inprogress")
def get_inprogress_tickets(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    tickets = db.query(Ticket).filter(Ticket.status == "InProgress").order_by(Ticket.created_at.desc()).all()
    result = []
    for ticket in tickets:
        creator = db.query(User).filter(User.id == ticket.user_id).first() if ticket.user_id else None
        result.append({
            "id": ticket.id,
            "issue_title": ticket.issue_title,
            "priority": ticket.priority,
            "status": ticket.status,
            "department": ticket.department,
            "project": ticket.project,
            "created_at": ticket.created_at,
            "created_by_name": creator.full_name if creator else "Unknown User"
        })
    return result

@router.get("/completed")
def get_completed_tickets(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    tickets = db.query(Ticket).filter(Ticket.status == "Completed").order_by(Ticket.created_at.desc()).all()
    result = []
    for ticket in tickets:
        creator = db.query(User).filter(User.id == ticket.user_id).first() if ticket.user_id else None
        result.append({
            "id": ticket.id,
            "issue_title": ticket.issue_title,
            "priority": ticket.priority,
            "status": ticket.status,
            "department": ticket.department,
            "project": ticket.project,
            "created_at": ticket.created_at,
            "created_by_name": creator.full_name if creator else "Unknown User"
        })
    return result

# ==================== DOWNLOAD ATTACHMENT ====================
@router.get("/{ticket_id}/download")
def download_attachment(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    
    if not ticket or not ticket.screenshot:
        raise HTTPException(status_code=404, detail="File not found")
    
    file_path = os.path.join("fastapi_app", "ticket_uploads", ticket.screenshot)
    
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found")
    
    return FileResponse(
        path=file_path,
        filename=ticket.screenshot,
        media_type='application/octet-stream',
        headers={
            "Content-Disposition": f"attachment; filename={ticket.screenshot}"
        }
    )



# ==================== TICKET COUNTS ====================
@router.get("/tickets-count")
def get_ticket_counts(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    pending = db.query(Ticket).filter(Ticket.status == "Pending").count()
    inprogress = db.query(Ticket).filter(Ticket.status == "InProgress").count()
    completed = db.query(Ticket).filter(Ticket.status == "Completed").count()
    total = db.query(Ticket).count()

    return {
        "pending": pending,
        "inprogress": inprogress,
        "completed": completed,
        "total": total
    }

# ==================== UPDATE TICKET ====================
@router.put("/{ticket_id}")
def update_ticket(
    ticket_id: int,
    issue_title: str = None,
    description: str = None,
    priority: str = None,
    status: str = None,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()

    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")

    # OLD VALUES
    old_status = ticket.status
    old_priority = ticket.priority
    old_description = ticket.description
    old_title = ticket.issue_title

    # UPDATE
    if issue_title:
        ticket.issue_title = issue_title
    if description:
        ticket.description = description
    if priority:
        ticket.priority = priority
    if status:
        valid_status = ["Pending", "InProgress", "Completed"]
        if status not in valid_status:
            raise HTTPException(status_code=400, detail="Invalid status")
        ticket.status = status

    db.commit()
    db.refresh(ticket)

    # HISTORY LOGS
    if status and old_status != ticket.status:
        db.add(TicketHistory(
            ticket_id=ticket.id,
            changed_by=current_user.id,
            field_changed="status",
            old_value=old_status,
            new_value=ticket.status
        ))

    if priority and old_priority != ticket.priority:
        db.add(TicketHistory(
            ticket_id=ticket.id,
            changed_by=current_user.id,
            field_changed="priority",
            old_value=old_priority,
            new_value=ticket.priority
        ))

    if description and old_description != ticket.description:
        db.add(TicketHistory(
            ticket_id=ticket.id,
            changed_by=current_user.id,
            field_changed="description",
            old_value=old_description,
            new_value=ticket.description
        ))

    if issue_title and old_title != ticket.issue_title:
        db.add(TicketHistory(
            ticket_id=ticket.id,
            changed_by=current_user.id,
            field_changed="issue_title",
            old_value=old_title,
            new_value=ticket.issue_title
        ))

    db.commit()

    return {"message": "Ticket updated successfully"}

# ==================== ASSIGN USERS TO TICKET ====================
@router.post("/{ticket_id}/assign")
def assign_users(
    ticket_id: int,
    user_ids: List[int],
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()

    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")

    for uid in user_ids:
        user = db.query(User).filter(User.id == uid).first()
        if not user:
            raise HTTPException(status_code=404, detail=f"User {uid} not found")

        assignment = TicketAssignment(
            ticket_id=ticket_id,
            user_id=uid,
            assigned_by=current_user.id,
            created_at=datetime.now()
        )
        db.add(assignment)

    db.commit()
    return {"message": "Users assigned successfully"}

# ==================== GET ASSIGNED USERS ====================
@router.get("/{ticket_id}/assigned-users")
def get_assigned_users(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    assignments = db.query(TicketAssignment).filter(
        TicketAssignment.ticket_id == ticket_id
    ).all()

    result = []
    for a in assignments:
        user = db.query(User).filter(User.id == a.user_id).first()
        if user:
            result.append({
                "user_id": user.id,
                "email": user.email,
                "full_name": user.full_name,
                "assigned_at": a.created_at
            })

    return result

# ==================== REMOVE ASSIGNMENT ====================
@router.delete("/{ticket_id}/assign/{user_id}")
def remove_assignment(
    ticket_id: int,
    user_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    assignment = db.query(TicketAssignment).filter(
        TicketAssignment.ticket_id == ticket_id,
        TicketAssignment.user_id == user_id
    ).first()

    if not assignment:
        raise HTTPException(404, "Assignment not found")

    db.delete(assignment)

    log = UserActivityLog(
        user_id=current_user.id,
        ticket_id=ticket_id,
        action_type="unassign",
        description=f"User {user_id} removed from ticket"
    )
    db.add(log)
    db.commit()

    return {"message": "User removed from ticket"}

# ==================== TICKET HISTORY ====================
@router.get("/{ticket_id}/history")
def get_ticket_history(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    return db.query(TicketHistory)\
        .filter(TicketHistory.ticket_id == ticket_id)\
        .order_by(TicketHistory.changed_at.desc())\
        .all()

# ==================== COMMENTS ====================
@router.post("/{ticket_id}/comments")
def add_comment(
    ticket_id: int,
    data: CommentRequest,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()

    if not ticket:
        raise HTTPException(404, "Ticket not found")

    comment = TicketComment(
        ticket_id=ticket_id,
        user_id=current_user.id,
        comment_text=data.comment,
        created_at=datetime.now()
    )

    db.add(comment)
    db.commit()

    # Create notification for ticket owner
    if ticket.user_id != current_user.id:
        notification = Notification(
            user_id=ticket.user_id,
            message=f"{current_user.full_name or current_user.email} commented on your ticket: '{ticket.issue_title}'",
            is_read=False,
            created_at=datetime.now()
        )
        db.add(notification)
        db.commit()

    return {"message": "Comment added successfully"}

@router.get("/{ticket_id}/comments")
def get_comments(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()

    if not ticket:
        raise HTTPException(404, "Ticket not found")

    comments = db.query(TicketComment).filter(
        TicketComment.ticket_id == ticket_id
    ).order_by(TicketComment.created_at.desc()).all()

    result = []
    for comment in comments:
        user = db.query(User).filter(User.id == comment.user_id).first()
        result.append({
            "id": comment.id,
            "comment": comment.comment_text,
            "user_name": user.full_name if user else "Unknown",
            "user_email": user.email if user else "Unknown",
            "user_image": user.profile_picture if user else None,
            "created_at": comment.created_at
        })

    return result

@router.get("/{ticket_id}/comments/count")
def comments_count(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    count = db.query(TicketComment).filter(
        TicketComment.ticket_id == ticket_id
    ).count()
    return {"comments_count": count}