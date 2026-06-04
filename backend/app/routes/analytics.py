from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Experiment, Dataset, User
from app.schemas import AnalyticsSummary, SegmentAnalysisResponse, TrendDataPoint
from app.auth import get_current_user
from app.services.analytics_service import get_analytics_summary, get_segment_analysis, get_trend_data
from typing import List

router = APIRouter(prefix="/analytics", tags=["Analytics"])

def get_experiment_dataset_id(experiment_id: int, user_id: int, db: Session) -> int:
    """Helper to fetch dataset_id for a user's experiment, ensuring dataset exists."""
    exp = db.query(Experiment).filter(
        Experiment.id == experiment_id, 
        Experiment.owner_id == user_id
    ).first()
    
    if not exp:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Experiment not found."
        )
        
    dataset = db.query(Dataset).filter(Dataset.experiment_id == experiment_id).first()
    if not dataset:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No uploaded dataset found for this experiment. Please upload data first."
        )
    return dataset.id

@router.get("/summary/{experiment_id}", response_model=AnalyticsSummary)
def get_summary(
    experiment_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    dataset_id = get_experiment_dataset_id(experiment_id, current_user.id, db)
    summary = get_analytics_summary(db, dataset_id)
    if not summary:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Dataset contains no valid records."
        )
    return summary

@router.get("/segments/{experiment_id}", response_model=SegmentAnalysisResponse)
def get_segments(
    experiment_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    dataset_id = get_experiment_dataset_id(experiment_id, current_user.id, db)
    return get_segment_analysis(db, dataset_id)

@router.get("/trends/{experiment_id}", response_model=List[TrendDataPoint])
def get_trends(
    experiment_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    dataset_id = get_experiment_dataset_id(experiment_id, current_user.id, db)
    return get_trend_data(db, dataset_id)
