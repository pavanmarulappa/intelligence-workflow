from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from fastapi_app.core.database import get_db
from fastapi_app.models.workflow import Workflow
from datetime import datetime
from fastapi_app.models.workflow_execution_log import WorkflowExecutionLog
from pydantic import BaseModel
from typing import Optional

# ============ Pydantic Models ============

class WorkflowCreate(BaseModel):
    name: str
    workflow_code: str
    trigger_type: str
    owner_team: str

class WorkflowUpdate(BaseModel):
    name: Optional[str] = None
    workflow_code: Optional[str] = None
    trigger_type: Optional[str] = None
    owner_team: Optional[str] = None
    status: Optional[str] = None

# ============ WORKFLOW BUILDER MODELS ============
class NodeConfig(BaseModel):
    """Configuration for a single node"""
    type: str  # TRIGGER, CONDITION, ACTION, AI
    title: str
    subtitle: Optional[str] = None
    config: Optional[dict] = None
    position: Optional[dict] = None
    gradient: Optional[str] = None
    icon: Optional[str] = None

class EdgeConfig(BaseModel):
    """Connection between two nodes"""
    source: str
    target: str
    animated: Optional[bool] = True
    style: Optional[dict] = None

class WorkflowBuilderSave(BaseModel):
    """Model for saving workflow from builder"""
    name: str
    description: Optional[str] = None
    trigger_type: str  # manual, scheduled, event_based, api_webhook
    owner_team: str = "default"
    nodes: list[NodeConfig] = []
    edges: list[EdgeConfig] = []
    config: Optional[dict] = {}
    status: Optional[str] = "active"
# ================================================

class WorkflowRunResponse(BaseModel):
    message: str
    execution_id: Optional[int] = None

# ============ Router ============

router = APIRouter(
    prefix="/workflows",
    tags=["Workflows"]
)
# ============ SEED DEFAULT WORKFLOWS ============
@router.post("/seed")
def seed_default_workflows(db: Session = Depends(get_db)):
    """Add default workflows to the database"""
    
    # Check if workflows already exist
    existing_count = db.query(Workflow).count()
    if existing_count > 0:
        return {
            "message": f"Workflows already exist ({existing_count} workflows found)",
            "workflows_added": 0
        }
    
    # Delete any orphaned logs just in case
    db.query(WorkflowExecutionLog).delete()
    db.commit()
    
    default_workflows = [
        Workflow(
            name="Auto-Assign Critical Tickets",
            workflow_code="AUTO_ASSIGN_001",
            trigger_type="event_based",
            owner_team="Engineering",
            status="active",
            success_rate=95.5,
            execution_count=42
        ),
        Workflow(
            name="SLA Breach Alert",
            workflow_code="SLA_ALERT_001",
            trigger_type="event_based",
            owner_team="Operations",
            status="active",
            success_rate=100.0,
            execution_count=38
        ),
        Workflow(
            name="Daily Digest Report",
            workflow_code="DIGEST_REPORT_001",
            trigger_type="scheduled",
            owner_team="Reporting",
            status="active",
            success_rate=95.2,
            execution_count=120
        ),
        Workflow(
            name="Product Update Sync",
            workflow_code="PRODUCT_SYNC_001",
            trigger_type="scheduled",
            owner_team="Product",
            status="active",
            success_rate=72.4,
            execution_count=89
        ),
        Workflow(
            name="Team Performance Analytics",
            workflow_code="TEAM_ANALYTICS_001",
            trigger_type="scheduled",
            owner_team="Management",
            status="paused",  # ✅ Changed from "inactive" to "paused"
            success_rate=100.0,
            execution_count=56
        )
    ]
    
    for wf in default_workflows:
        db.add(wf)
    
    db.commit()
    
    return {
        "message": f"Successfully added {len(default_workflows)} default workflows",
        "workflows_added": len(default_workflows)
    }
# ============ RESET WORKFLOWS ============
@router.post("/reset")
def reset_workflows(db: Session = Depends(get_db)):
    """Delete all workflows and create default ones"""
    
    # FIRST: Delete all execution logs
    db.query(WorkflowExecutionLog).delete()
    db.commit()
    
    # THEN: Delete all workflows
    db.query(Workflow).delete()
    db.commit()
    
    # Create default workflows with VALID enum values
    default_workflows = [
        Workflow(
            name="Auto-Assign Critical Tickets",
            workflow_code="AUTO_ASSIGN_001",
            trigger_type="event_based",
            owner_team="Engineering",
            status="active",  # ✅ Valid
            success_rate=95.5,
            execution_count=42
        ),
        Workflow(
            name="SLA Breach Alert",
            workflow_code="SLA_ALERT_001",
            trigger_type="event_based",
            owner_team="Operations",
            status="active",  # ✅ Valid
            success_rate=100.0,
            execution_count=38
        ),
        Workflow(
            name="Daily Digest Report",
            workflow_code="DIGEST_REPORT_001",
            trigger_type="scheduled",
            owner_team="Reporting",
            status="active",  # ✅ Valid
            success_rate=95.2,
            execution_count=120
        ),
        Workflow(
            name="Product Update Sync",
            workflow_code="PRODUCT_SYNC_001",
            trigger_type="scheduled",
            owner_team="Product",
            status="active",  # ✅ Valid
            success_rate=72.4,
            execution_count=89
        ),
        Workflow(
            name="Team Performance Analytics",
            workflow_code="TEAM_ANALYTICS_001",
            trigger_type="scheduled",
            owner_team="Management",
            status="paused",  # ✅ Changed from "inactive" to "paused"
            success_rate=100.0,
            execution_count=56
        )
    ]
    
    for wf in default_workflows:
        db.add(wf)
    
    db.commit()
    
    return {
        "message": f"Reset successful. Added {len(default_workflows)} default workflows",
        "workflows_added": len(default_workflows)
    }
# ============ CREATE Workflow ============
@router.post("/")
def create_workflow(
    workflow_data: WorkflowCreate,
    db: Session = Depends(get_db)
):
    """Create a new workflow"""
    workflow = Workflow(
        name=workflow_data.name,
        workflow_code=workflow_data.workflow_code,
        trigger_type=workflow_data.trigger_type,
        owner_team=workflow_data.owner_team,
        status="active"
    )

    db.add(workflow)
    db.commit()
    db.refresh(workflow)

    return {
        "message": "Workflow created successfully",
        "data": workflow
    }

# ============ GET All Workflows ============
@router.get("/")
def get_workflows(
    search: Optional[str] = None,
    status: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Get all workflows with optional filters"""
    query = db.query(Workflow)

    if search:
        query = query.filter(
            Workflow.name.ilike(f"%{search}%")
        )

    if status:
        query = query.filter(
            Workflow.status == status
        )

    workflows = query.all()
    
    # Convert to dict with success_rate and other fields
    result = []
    for w in workflows:
        # Calculate node count
        node_count = len(w.nodes) if w.nodes else 0
        
        result.append({
            "id": w.id,
            "name": w.name,
            "workflow_code": w.workflow_code,
            "description": w.description or "",
            
            # raw values
            "status": w.status,
            "execution_count": w.execution_count,
            "success_rate": w.success_rate or 0,
            
            # display values
            "status_label": w.status.title() if w.status else "Inactive",
            "execution_label": f"{w.execution_count} Executions",
            "success_label": f"{w.success_rate or 0}%",
            
            # builder fields
            "node_count": node_count,
            "nodes": w.nodes or [],
            "edges": w.edges or [],
            "config": w.config or {},
            
            "trigger_type": w.trigger_type,
            "owner_team": w.owner_team,
            "last_run": w.last_run,
            "created_at": w.created_at
        })
    return result

@router.get("/stats")
def workflow_stats(db: Session = Depends(get_db)):
    """Get workflow statistics for dashboard"""
    total = db.query(Workflow).count()
    active = db.query(Workflow).filter(Workflow.status == "active").count()
    paused = db.query(Workflow).filter(Workflow.status == "paused").count()
    
    # Get all workflows for calculations
    workflows = db.query(Workflow).all()
    
    # Calculate failed workflows (you can adjust this logic based on your needs)
    # For now, let's assume any workflow with success_rate < 70% is "failed"
    failed = len([w for w in workflows if w.success_rate and w.success_rate < 70])
    
    # Calculate average success rate
    success_rates = [w.success_rate for w in workflows if w.success_rate is not None]
    avg_success_rate = sum(success_rates) / len(success_rates) if success_rates else 0
    
    # Calculate total executions
    total_executions = sum([w.execution_count for w in workflows])
    
    # Calculate last run (most recent)
    last_run = None
    if workflows:
        sorted_workflows = sorted(workflows, key=lambda x: x.last_run if x.last_run else datetime.min, reverse=True)
        last_run = sorted_workflows[0].last_run if sorted_workflows[0].last_run else None

    return {
        "total_workflows": total,
        "active": active,
        "paused": paused,
        "failed": failed,
        "total_executions": total_executions,
        "average_success_rate": round(avg_success_rate, 1),
        "last_run": last_run
    }

# ============ GET All Logs ============
@router.get("/logs/all")
def get_all_logs(
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Get all execution logs"""
    logs = db.query(
        WorkflowExecutionLog
    ).order_by(
        WorkflowExecutionLog.executed_at.desc()
    ).limit(limit).all()

    return logs

# ============ GET Single Workflow ============
@router.get("/{workflow_id}")
def get_workflow(
    workflow_id: int,
    db: Session = Depends(get_db)
):
    """Get a single workflow by ID"""
    workflow = db.query(Workflow).filter(
        Workflow.id == workflow_id
    ).first()

    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")

    return {
        "id": workflow.id,
        "name": workflow.name,
        "workflow_code": workflow.workflow_code,
        "description": workflow.description or "",
        
        "status": workflow.status,
        "status_label": workflow.status.title() if workflow.status else "Inactive",
        
        "execution_count": workflow.execution_count,
        "execution_label": f"{workflow.execution_count} Executions",
        
        "success_rate": workflow.success_rate or 0,
        "success_label": f"{workflow.success_rate or 0}%",
        
        # builder fields
        "nodes": workflow.nodes or [],
        "edges": workflow.edges or [],
        "config": workflow.config or {},
        "node_count": len(workflow.nodes) if workflow.nodes else 0,
        
        "trigger_type": workflow.trigger_type,
        "owner_team": workflow.owner_team,
        "last_run": workflow.last_run,
        "created_at": workflow.created_at
    }

# ============ UPDATE Workflow ============
@router.put("/{workflow_id}")
def update_workflow(
    workflow_id: int,
    workflow_data: WorkflowUpdate,
    db: Session = Depends(get_db)
):
    """Update an existing workflow"""
    workflow = db.query(Workflow).filter(
        Workflow.id == workflow_id
    ).first()

    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")

    # Update only fields that are provided
    if workflow_data.name is not None:
        workflow.name = workflow_data.name
    if workflow_data.workflow_code is not None:
        workflow.workflow_code = workflow_data.workflow_code
    if workflow_data.trigger_type is not None:
        workflow.trigger_type = workflow_data.trigger_type
    if workflow_data.owner_team is not None:
        workflow.owner_team = workflow_data.owner_team
    if workflow_data.status is not None:
        workflow.status = workflow_data.status

    db.commit()
    db.refresh(workflow)

    return {
        "message": "Workflow updated successfully",
        "data": workflow
    }

# ============ DELETE Workflow ============
@router.delete("/{workflow_id}")
def delete_workflow(
    workflow_id: int,
    db: Session = Depends(get_db)
):
    """Delete a workflow"""
    workflow = db.query(Workflow).filter(
        Workflow.id == workflow_id
    ).first()

    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")

    db.delete(workflow)
    db.commit()

    return {"message": "Workflow deleted successfully"}


# ============ RUN Workflow ============
@router.post("/{workflow_id}/run")
def run_workflow(
    workflow_id: int,
    db: Session = Depends(get_db)
):
    """Execute a workflow"""
    workflow = db.query(Workflow).filter(
        Workflow.id == workflow_id
    ).first()

    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")

    # Update execution count
    workflow.execution_count += 1
    workflow.last_run = datetime.utcnow()

    # Create execution log
    log = WorkflowExecutionLog(
        workflow_id=workflow.id,
        status="success"  # You can implement actual execution logic here
    )

    db.add(log)
    db.commit()

    return {
        "message": "Workflow executed successfully",
        "execution_id": log.id
    }

    # ============ PAUSE Workflow ============
@router.put("/{workflow_id}/pause")
def pause_workflow(
    workflow_id: int,
    db: Session = Depends(get_db)
):
    """Pause a workflow"""
    workflow = db.query(Workflow).filter(
        Workflow.id == workflow_id
    ).first()

    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")

    workflow.status = "paused"
    db.commit()

    return {"message": "Workflow paused successfully"}

# ============ ACTIVATE Workflow ============
@router.put("/{workflow_id}/activate")
def activate_workflow(
    workflow_id: int,
    db: Session = Depends(get_db)
):
    """Activate a workflow"""
    workflow = db.query(Workflow).filter(
        Workflow.id == workflow_id
    ).first()

    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")

    workflow.status = "active"
    db.commit()

    return {"message": "Workflow activated successfully"}


# ============ GET Logs ============
@router.get("/{workflow_id}/logs")
def get_logs(
    workflow_id: int,
    limit: int = 50,
    db: Session = Depends(get_db)
):
    """Get execution logs for a workflow"""
    workflow = db.query(Workflow).filter(
        Workflow.id == workflow_id
    ).first()

    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")

    logs = db.query(
        WorkflowExecutionLog
    ).filter(
        WorkflowExecutionLog.workflow_id == workflow_id
    ).order_by(
        WorkflowExecutionLog.executed_at.desc()
    ).limit(limit).all()

    return logs

# ============ WORKFLOW BUILDER ENDPOINTS ============
@router.get("/builder/templates")
def get_workflow_templates(
    db: Session = Depends(get_db)
):
    """Get workflow templates for the sidebar"""
    try:
        # Simplified query - just get all workflows
        workflows = db.query(Workflow).all()
        
        # Return simplified data for sidebar
        result = []
        for wf in workflows:
            node_count = len(wf.nodes) if wf.nodes else 0
            result.append({
                "id": wf.id,
                "name": wf.name,
                "node_count": node_count,
                "status": wf.status,
                "created_at": wf.created_at,
                "success_rate": wf.success_rate or 0
            })
        
        return result
    except Exception as e:
        print(f"Error in templates: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/builder/save")
def save_workflow_from_builder(
    workflow_data: WorkflowBuilderSave,
    db: Session = Depends(get_db)
):
    """Save a workflow created from the visual builder"""
    
    # Check if workflow_code already exists
    import uuid
    workflow_code = workflow_data.name.replace(" ", "_").upper()[:20] + "_" + str(uuid.uuid4())[:8]
    
    # Create new workflow
    workflow = Workflow(
        name=workflow_data.name,
        workflow_code=workflow_code,
        description=workflow_data.description or "",
        trigger_type=workflow_data.trigger_type,
        owner_team=workflow_data.owner_team,
        status=workflow_data.status or "active",
        nodes=[node.dict() for node in workflow_data.nodes],
        edges=[edge.dict() for edge in workflow_data.edges],
        config=workflow_data.config or {},
        execution_count=0,
        success_rate=0.0
    )
    
    db.add(workflow)
    db.commit()
    db.refresh(workflow)
    
    return {
        "message": "Workflow saved successfully",
        "workflow_id": workflow.id,
        "data": workflow
    }

@router.get("/builder/{workflow_id}")
def get_workflow_for_builder(
    workflow_id: int,
    db: Session = Depends(get_db)
):
    """Get workflow data for the visual builder"""
    
    workflow = db.query(Workflow).filter(
        Workflow.id == workflow_id
    ).first()
    
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")
    
    return {
        "id": workflow.id,
        "name": workflow.name,
        "description": workflow.description,
        "trigger_type": workflow.trigger_type,
        "owner_team": workflow.owner_team,
        "status": workflow.status,
        "nodes": workflow.nodes or [],
        "edges": workflow.edges or [],
        "config": workflow.config or {},
        "execution_count": workflow.execution_count,
        "success_rate": workflow.success_rate,
        "last_run": workflow.last_run,
        "created_at": workflow.created_at
    }


@router.put("/builder/{workflow_id}")
def update_workflow_from_builder(
    workflow_id: int,
    workflow_data: WorkflowBuilderSave,
    db: Session = Depends(get_db)
):
    """Update a workflow from the visual builder"""
    
    workflow = db.query(Workflow).filter(
        Workflow.id == workflow_id
    ).first()
    
    if not workflow:
        raise HTTPException(status_code=404, detail="Workflow not found")
    
    # Update fields
    if workflow_data.name:
        workflow.name = workflow_data.name
    if workflow_data.description is not None:
        workflow.description = workflow_data.description
    if workflow_data.trigger_type:
        workflow.trigger_type = workflow_data.trigger_type
    if workflow_data.owner_team:
        workflow.owner_team = workflow_data.owner_team
    if workflow_data.status:
        workflow.status = workflow_data.status
    if workflow_data.nodes is not None:
        workflow.nodes = [node.dict() for node in workflow_data.nodes]
    if workflow_data.edges is not None:
        workflow.edges = [edge.dict() for edge in workflow_data.edges]
    if workflow_data.config is not None:
        workflow.config = workflow_data.config
    
    db.commit()
    db.refresh(workflow)
    
    return {
        "message": "Workflow updated successfully",
        "data": workflow
    }
