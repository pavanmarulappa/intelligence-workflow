# from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
# from fastapi_app.core.database import Base
# from datetime import datetime



# class Ticket(Base):
#     __tablename__ = "tickets"

#     id = Column(Integer, primary_key=True, index=True)

#     status = Column(String(50), default="Pending")

#     priority = Column(String(50))

#     issue_title = Column(String(255))

#     description = Column(String(2000))

#     product = Column(String(255))

#     screenshot = Column(String(500), nullable=True)

#     created_at = Column(DateTime, default=datetime.utcnow)

#     updated_at = Column(
#         DateTime,
#         default=datetime.utcnow,
#         onupdate=datetime.utcnow
#     )


# class DraftTicket(Base):
#     __tablename__ = "draft_tickets"

#     id = Column(Integer, primary_key=True, index=True)

#     priority = Column(String(50), nullable=True)

#     issue_title = Column(String(255), nullable=True)

#     description = Column(String(2000), nullable=True)

#     screenshot = Column(String(500), nullable=True)

#     created_at = Column(DateTime, default=datetime.utcnow)

#     updated_at = Column(DateTime, default=datetime.utcnow)


# class TicketAssignment(Base):
#     __tablename__ = "ticket_assignments"

#     id = Column(Integer, primary_key=True, index=True)

#     ticket_id = Column(Integer, ForeignKey("tickets.id"))

#     user_id = Column(Integer, ForeignKey("users.id"))

#     assigned_by = Column(Integer, ForeignKey("users.id"))

#     created_at = Column(DateTime, default=datetime.utcnow)


# class TicketComment(Base):
#     __tablename__ = "ticket_comments"

#     id = Column(Integer, primary_key=True, index=True)

#     ticket_id = Column(Integer, ForeignKey("tickets.id"))

#     user_id = Column(Integer, ForeignKey("users.id"))

#     comment_text = Column(String(2000))

#     created_at = Column(DateTime, default=datetime.utcnow)

from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text
from fastapi_app.core.database import Base
from datetime import datetime


class Ticket(Base):
    __tablename__ = "tickets"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    status = Column(String(50), default="Pending")
    priority = Column(String(50), default="Medium")
    issue_title = Column(String(255))
    description = Column(String(2000))
   
    screenshot = Column(String(500), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    department = Column(String(255), nullable=False)
    project = Column(String(255), nullable=False)


class DraftTicket(Base):
    __tablename__ = "draft_tickets"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    department = Column(String(255), nullable=True)
    project = Column(String(255), nullable=True)

    priority = Column(String(50), nullable=True)
    issue_title = Column(String(255), nullable=True)
    description = Column(String(2000), nullable=True)
    screenshot = Column(String(500), nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class TicketAssignment(Base):
    __tablename__ = "ticket_assignments"

    id = Column(Integer, primary_key=True, index=True)
    ticket_id = Column(Integer, ForeignKey("tickets.id"))
    user_id = Column(Integer, ForeignKey("users.id"))
    assigned_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime, default=datetime.utcnow)


class TicketComment(Base):
    __tablename__ = "ticket_comments"

    id = Column(Integer, primary_key=True, index=True)
    ticket_id = Column(Integer, ForeignKey("tickets.id"))
    user_id = Column(Integer, ForeignKey("users.id"))
    comment_text = Column(Text)  # Changed to Text for longer comments
    created_at = Column(DateTime, default=datetime.utcnow)