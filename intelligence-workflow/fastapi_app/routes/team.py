from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List

from fastapi_app.core.database import get_db
from fastapi_app.models.team import Team
from fastapi_app.models.team_member import TeamMember
from fastapi_app.models.user import User
from fastapi_app.routes.auth import get_current_user

router = APIRouter(tags=["Team Management"])

class TeamCreate(BaseModel):
    team_name: str
    project: str
    description: str
    team_color: str
    member_ids: List[int]

class TeamLeadRequest(BaseModel):
    user_id: int


@router.post("/teams")
def create_team(
    data: TeamCreate,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    team = Team(
        team_name=data.team_name,
        project=data.project,
        description=data.description,
        team_color=data.team_color,
        created_by=current_user.id
    )

    db.add(team)
    db.commit()
    db.refresh(team)

    unique_member_ids = list(set(data.member_ids))
    added_members = []
    
    for user_id in unique_member_ids:
        user = db.query(User).filter(User.id == user_id).first()

        if not user:
            raise HTTPException(404, f"User with ID {user_id} not found")

        team_member = TeamMember(
            team_id=team.id,
            user_id=user_id
        )

        db.add(team_member)
        added_members.append(user_id)

    db.commit()

    return {
        "message": "Team created successfully",
        "team": {
            "id": team.id,
            "team_name": team.team_name,
            "project": team.project,
            "description": team.description,
            "team_color": team.team_color
        },
        "member_ids": added_members
    }

@router.get("/teams")
def get_all_teams(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    teams = db.query(Team).all()

    result = []

    for team in teams:
        count = db.query(TeamMember).filter(
            TeamMember.team_id == team.id
        ).count()

        # Resolve team lead name
        lead_member = db.query(TeamMember).filter(
            TeamMember.team_id == team.id,
            TeamMember.is_team_lead == True
        ).first()

        team_lead_name = None
        if lead_member:
            lead_user = db.query(User).filter(User.id == lead_member.user_id).first()
            if lead_user:
                team_lead_name = lead_user.full_name

        result.append({
            "team_id": team.id,
            "team_name": team.team_name,
            "project": team.project,
            "description": team.description,
            "team_color": team.team_color,
            "members_count": count,
            "team_lead_name": team_lead_name
        })

    return result

@router.get("/teams/count")
def teams_count(
    db: Session = Depends(get_db)
):
    count = db.query(Team).count()
    return {"total_teams": count}


@router.get("/teams/{team_id}")
def get_team_details(
    team_id: int,
    db: Session = Depends(get_db)
):
    team = db.query(Team).filter(Team.id == team_id).first()

    if not team:
        raise HTTPException(404, "Team not found")

    members = db.query(TeamMember).filter(
        TeamMember.team_id == team_id
    ).all()

    member_list = []

    for member in members:
        user = db.query(User).filter(User.id == member.user_id).first()

        member_list.append({
            "user_id": user.id,
            "name": user.full_name,
            "is_team_lead": member.is_team_lead
        })

    return {
        "team_name": team.team_name,
        "project": team.project,
        "description": team.description,
        "team_color": team.team_color,
        "members": member_list
    }

@router.put("/teams/{team_id}/set-lead")
def set_team_lead(
    team_id: int,
    data: TeamLeadRequest,
    db: Session = Depends(get_db)
):
    team = db.query(Team).filter(Team.id == team_id).first()

    if not team:
        raise HTTPException(404, "Team not found")

    db.query(TeamMember).filter(
        TeamMember.team_id == team_id
    ).update({"is_team_lead": False})

    member = db.query(TeamMember).filter(
        TeamMember.team_id == team_id,
        TeamMember.user_id == data.user_id
    ).first()

    if not member:
        raise HTTPException(404, "User not in team")

    member.is_team_lead = True
    db.commit()

    return {"message": "Team lead updated successfully"}

@router.get("/teams/{team_id}/summary-members")
def get_team_members(
    team_id: int,
    db: Session = Depends(get_db)
):
    members = db.query(TeamMember).filter(
        TeamMember.team_id == team_id
    ).all()

    result = []

    for member in members:
        user = db.query(User).filter(
            User.id == member.user_id
        ).first()

        result.append({
            "user_id": user.id,
            "name": user.full_name,
            "is_online": user.is_online
        })

    return result

@router.get("/teams/{team_id}/online-count")
def online_members_count(
    team_id: int,
    db: Session = Depends(get_db)
):
    members = db.query(TeamMember).filter(
        TeamMember.team_id == team_id
    ).all()

    count = 0

    for member in members:
        user = db.query(User).filter(
            User.id == member.user_id,
            User.is_online == True
        ).first()

        if user:
            count += 1

    return {"online_members": count}
