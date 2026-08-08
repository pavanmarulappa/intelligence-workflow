from pydantic import BaseModel, field_validator
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from fastapi_app.core.database import get_db
from fastapi_app.models.project import Project
from fastapi_app.models.user import User
from fastapi_app.models.department import Department

router = APIRouter(
    prefix="/projects",
    tags=["Projects"]
)

VALID_PRIORITIES = ["Low", "Medium", "High", "Critical"]


# =========================
# SCHEMAS
# =========================

class ProjectCreate(BaseModel):
    user_id: int
    department_id: int

    name: str
    description: Optional[str] = None
    priority: str

    @field_validator("priority")
    @classmethod
    def validate_priority(cls, value):
        if value not in VALID_PRIORITIES:
            raise ValueError(
                f"Priority must be one of {VALID_PRIORITIES}"
            )
        return value


class ProjectUpdate(BaseModel):
    department_id: Optional[int] = None

    name: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[str] = None

    @field_validator("priority")
    @classmethod
    def validate_priority(cls, value):
        if value and value not in VALID_PRIORITIES:
            raise ValueError(
                f"Priority must be one of {VALID_PRIORITIES}"
            )
        return value


class ProjectResponse(BaseModel):
    id: int
    user_id: int
    department_id: int

    name: str
    description: Optional[str]
    priority: str

    class Config:
        from_attributes = True


# =========================
# CREATE PROJECT
# =========================

@router.post("/", response_model=ProjectResponse)
def create_project(
    project: ProjectCreate,
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(
        User.id == project.user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    department = db.query(Department).filter(
        Department.id == project.department_id
    ).first()

    if not department:
        raise HTTPException(
            status_code=404,
            detail="Department not found"
        )

    new_project = Project(
        user_id=project.user_id,
        department_id=project.department_id,
        name=project.name,
        description=project.description,
        priority=project.priority
    )

    db.add(new_project)
    db.commit()
    db.refresh(new_project)

    return new_project


# =========================
# GET ALL PROJECTS
# =========================

@router.get("/", response_model=list[ProjectResponse])
def get_projects(
    db: Session = Depends(get_db)
):
    return db.query(Project).all()


# =========================
# GET PROJECT BY ID
# =========================

@router.get("/{project_id}", response_model=ProjectResponse)
def get_project(
    project_id: int,
    db: Session = Depends(get_db)
):
    project = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    return project


# =========================
# UPDATE PROJECT
# =========================

@router.put("/{project_id}", response_model=ProjectResponse)
def update_project(
    project_id: int,
    payload: ProjectUpdate,
    db: Session = Depends(get_db)
):
    project = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    if payload.department_id is not None:

        department = db.query(Department).filter(
            Department.id == payload.department_id
        ).first()

        if not department:
            raise HTTPException(
                status_code=404,
                detail="Department not found"
            )

        project.department_id = payload.department_id

    if payload.name is not None:
        project.name = payload.name

    if payload.description is not None:
        project.description = payload.description

    if payload.priority is not None:
        project.priority = payload.priority

    db.commit()
    db.refresh(project)

    return project


# =========================
# DELETE PROJECT
# =========================

@router.delete("/{project_id}")
def delete_project(
    project_id: int,
    db: Session = Depends(get_db)
):
    project = db.query(Project).filter(
        Project.id == project_id
    ).first()

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    db.delete(project)
    db.commit()

    return {
        "message": "Project deleted successfully"
    }


# =========================
# GET PROJECTS BY DEPARTMENT
# =========================

@router.get("/department/{department_id}")
def get_projects_by_department(
    department_id: int,
    db: Session = Depends(get_db)
):
    return db.query(Project).filter(
        Project.department_id == department_id
    ).all()