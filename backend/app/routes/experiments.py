from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import Experiment, User
from app.schemas import ExperimentCreate, ExperimentUpdate, ExperimentResponse
from app.auth import get_current_user

router = APIRouter(prefix="/experiments", tags=["Experiments"])

@router.get("", response_model=List[ExperimentResponse])
def get_experiments(
    current_user: User = Depends(get_current_user), 
    db: Session = Depends(get_db)
):
    experiments = db.query(Experiment).filter(Experiment.owner_id == current_user.id).all()
    
    # Process experiments to determine if they have datasets
    results = []
    for exp in experiments:
        exp_res = ExperimentResponse.model_validate(exp)
        # Check if experiment has a dataset
        exp_res.has_dataset = len(exp.datasets) > 0
        results.append(exp_res)
        
    return results

@router.post("", response_model=ExperimentResponse, status_code=status.HTTP_201_CREATED)
def create_experiment(
    exp_in: ExperimentCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    exp = Experiment(
        name=exp_in.name,
        description=exp_in.description,
        status=exp_in.status,
        version_a=exp_in.version_a,
        version_b=exp_in.version_b,
        start_date=exp_in.start_date,
        end_date=exp_in.end_date,
        owner_id=current_user.id
    )
    db.add(exp)
    db.commit()
    db.refresh(exp)
    
    exp_res = ExperimentResponse.model_validate(exp)
    exp_res.has_dataset = False
    return exp_res

@router.get("/{experiment_id}", response_model=ExperimentResponse)
def get_experiment(
    experiment_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    exp = db.query(Experiment).filter(
        Experiment.id == experiment_id, 
        Experiment.owner_id == current_user.id
    ).first()
    
    if not exp:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Experiment not found."
        )
        
    exp_res = ExperimentResponse.model_validate(exp)
    exp_res.has_dataset = len(exp.datasets) > 0
    return exp_res

@router.put("/{experiment_id}", response_model=ExperimentResponse)
def update_experiment(
    experiment_id: int,
    exp_in: ExperimentUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    exp = db.query(Experiment).filter(
        Experiment.id == experiment_id, 
        Experiment.owner_id == current_user.id
    ).first()
    
    if not exp:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Experiment not found."
        )
        
    # Update fields
    update_data = exp_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(exp, field, value)
        
    db.commit()
    db.refresh(exp)
    
    exp_res = ExperimentResponse.model_validate(exp)
    exp_res.has_dataset = len(exp.datasets) > 0
    return exp_res

@router.delete("/{experiment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_experiment(
    experiment_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    exp = db.query(Experiment).filter(
        Experiment.id == experiment_id, 
        Experiment.owner_id == current_user.id
    ).first()
    
    if not exp:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Experiment not found."
        )
        
    db.delete(exp)
    db.commit()
    return None
