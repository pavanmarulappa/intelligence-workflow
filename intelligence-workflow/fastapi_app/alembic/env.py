from logging.config import fileConfig
from sqlalchemy import engine_from_config
from sqlalchemy import pool
from alembic import context
import sys
import os

# ✅ Add your project path
PROJECT_ROOT = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "..")
)
sys.path.insert(0, PROJECT_ROOT)

# ✅ Import your database and models
from fastapi_app.core.database import Base

from fastapi_app.models.user import User
from fastapi_app.models.project import Project
from fastapi_app.models.user_product import UserProduct
from fastapi_app.models.role_master import RoleMaster
from fastapi_app.models.login_history import LoginHistory
from fastapi_app.models.ticket_history import TicketHistory
from fastapi_app.models.team import Team
from fastapi_app.models.workflow_execution_log import WorkflowExecutionLog
from fastapi_app.models.otp import OTP
from fastapi_app.models.module import Module
from fastapi_app.models.workflow import Workflow
from fastapi_app.models.ticket import (
    Ticket,
    DraftTicket,
    TicketAssignment,
    TicketComment,
)
from fastapi_app.models.team_member import TeamMember
from fastapi_app.models.user_activity_log import UserActivityLog
from fastapi_app.models.admin_notification import AdminNotification
from fastapi_app.models.ai_insights import (
    AISettings,
    AIRoutingRule,
    AIAssignmentLog,
)
from fastapi_app.models.project_team import ProjectTeam
from fastapi_app.models.department import Department
from fastapi_app.models.role_permission import RolePermission
from fastapi_app.models.orchestration import OrchestrationLog
from fastapi_app.models.user_notification import Notification
from fastapi_app.models.product import Product
# Import any other models you have

# this is the Alembic Config object
config = context.config

# Interpret the config file for Python logging
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# ✅ Set target_metadata to your Base.metadata
target_metadata = Base.metadata

def run_migrations_offline() -> None:
    """Run migrations in 'offline' mode."""
    url = config.get_main_option("sqlalchemy.url")
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()

def run_migrations_online() -> None:
    """Run migrations in 'online' mode."""
    connectable = engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata
        )

        with context.begin_transaction():
            context.run_migrations()

if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
