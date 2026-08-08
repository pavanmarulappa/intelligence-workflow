from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel

from fastapi_app.core.database import get_db
from fastapi_app.models.department import Department

router = APIRouter(tags=["Department Management"])


class DepartmentCreate(BaseModel):
    user_id: int
    department_name: str
    description: str

    low_priority_level: str = "Junior"
    medium_priority_level: str = "Mid"
    high_priority_level: str = "Senior"


class DepartmentUpdate(BaseModel):
    user_id: int
    department_name: str
    description: str

    low_priority_level: str
    medium_priority_level: str
    high_priority_level: str


@router.post("/departments")
def create_department(
    data: DepartmentCreate,
    db: Session = Depends(get_db)
):

    existing = db.query(Department).filter(
        Department.department_name == data.department_name
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Department already exists"
        )

    department = Department(
        user_id=data.user_id,
        department_name=data.department_name,
        description=data.description,
        low_priority_level=data.low_priority_level,
        medium_priority_level=data.medium_priority_level,
        high_priority_level=data.high_priority_level
    )

    db.add(department)
    db.commit()
    db.refresh(department)

    return {
        "message": "Department created successfully",
        "department": department
    }


@router.get("/departments")
def get_departments(
    db: Session = Depends(get_db)
):
    return db.query(Department).all()


@router.get("/departments/{department_id}")
def get_department(
    department_id: int,
    db: Session = Depends(get_db)
):

    department = db.query(Department).filter(
        Department.id == department_id
    ).first()

    if not department:
        raise HTTPException(
            status_code=404,
            detail="Department not found"
        )

    return department


@router.put("/departments/{department_id}")
def update_department(
    department_id: int,
    data: DepartmentUpdate,
    db: Session = Depends(get_db)
):

    department = db.query(Department).filter(
        Department.id == department_id
    ).first()

    if not department:
        raise HTTPException(
            status_code=404,
            detail="Department not found"
        )

    department.user_id = data.user_id
    department.department_name = data.department_name
    department.description = data.description

    department.low_priority_level = data.low_priority_level
    department.medium_priority_level = data.medium_priority_level
    department.high_priority_level = data.high_priority_level

    db.commit()
    db.refresh(department)

    return {
        "message": "Department updated successfully"
    }


@router.delete("/departments/{department_id}")
def delete_department(
    department_id: int,
    db: Session = Depends(get_db)
):

    department = db.query(Department).filter(
        Department.id == department_id
    ).first()

    if not department:
        raise HTTPException(
            status_code=404,
            detail="Department not found"
        )

    db.delete(department)
    db.commit()

    return {
        "message": "Department deleted successfully"
    }


@router.get("/departments/count")
def department_count(
    db: Session = Depends(get_db)
):
    return {
        "total_departments": db.query(Department).count()
    }