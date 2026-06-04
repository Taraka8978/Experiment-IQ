from fastapi import APIRouter, Depends, HTTPException, status, Response
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Experiment, Dataset, User
from app.auth import get_current_user
from app.services.analytics_service import get_analytics_summary
from app.services.report_generator import generate_csv_report, generate_pdf_report
from app.routes.statistics import get_significance, get_insights

router = APIRouter(prefix="/reports", tags=["Reports"])

def get_experiment_details(experiment_id: int, user_id: int, db: Session):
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
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No data uploaded for this experiment. Please upload a dataset first."
        )
    return exp, dataset

@router.get("/csv/{experiment_id}")
def download_csv_report(
    experiment_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    exp, dataset = get_experiment_details(experiment_id, current_user.id, db)
    
    # Gather summary and stats
    summary = get_analytics_summary(db, dataset.id)
    stats = get_significance(experiment_id, 95.0, current_user, db)
    
    csv_content = generate_csv_report(summary, stats)
    
    filename = f"ExperimentIQ_{exp.name.replace(' ', '_')}_Report.csv"
    
    return Response(
        content=csv_content,
        media_type="text/csv",
        headers={
            "Content-Disposition": f"attachment; filename={filename}"
        }
    )

@router.get("/pdf/{experiment_id}")
def download_pdf_report(
    experiment_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    exp, dataset = get_experiment_details(experiment_id, current_user.id, db)
    
    # Gather data
    summary = get_analytics_summary(db, dataset.id)
    stats = get_significance(experiment_id, 95.0, current_user, db)
    insights = get_insights(experiment_id, current_user, db)
    
    created_at_formatted = exp.created_at.strftime("%Y-%m-%d %H:%M:%S") if exp.created_at else "N/A"
    
    pdf_bytes = generate_pdf_report(
        experiment_name=exp.name,
        summary=summary,
        stats=stats,
        insights=insights,
        experiment_description=exp.description or "No description provided.",
        version_a_name=exp.version_a or "Control",
        version_b_name=exp.version_b or "Variant",
        status=exp.status,
        created_at_str=created_at_formatted
    )
    
    filename = f"ExperimentIQ_{exp.name.replace(' ', '_')}_Report.pdf"
    
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f"attachment; filename={filename}"
        }
    )
