from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Experiment, Dataset, DatasetRecord, User
from app.schemas import StatsResultResponse, InsightsResponse, InsightItem
from app.auth import get_current_user
from app.services.stats_engine import calculate_z_test, calculate_welch_t_test
from app.services.analytics_service import get_analytics_summary, get_segment_analysis

router = APIRouter(prefix="/statistics", tags=["Statistics"])

def get_experiment_dataset(experiment_id: int, user_id: int, db: Session):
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
            detail="Experiment has no uploaded dataset. Please upload data first."
        )
    return exp, dataset

@router.get("/significance/{experiment_id}", response_model=StatsResultResponse)
def get_significance(
    experiment_id: int,
    confidence_level: float = 95.0,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    _, dataset = get_experiment_dataset(experiment_id, current_user.id, db)
    
    # Query database aggregates for Z-test
    # A (Control)
    n_a = db.query(DatasetRecord).filter(DatasetRecord.dataset_id == dataset.id, DatasetRecord.version == 'A').count()
    x_a = db.query(DatasetRecord).filter(DatasetRecord.dataset_id == dataset.id, DatasetRecord.version == 'A', DatasetRecord.converted == True).count()
    
    # B (Variant)
    n_b = db.query(DatasetRecord).filter(DatasetRecord.dataset_id == dataset.id, DatasetRecord.version == 'B').count()
    x_b = db.query(DatasetRecord).filter(DatasetRecord.dataset_id == dataset.id, DatasetRecord.version == 'B', DatasetRecord.converted == True).count()
    
    # Perform Z-Test
    stats_res = calculate_z_test(n_a, x_a, n_b, x_b, confidence_level)
    
    # Perform Welch's T-Test for Revenue
    rev_a = [r[0] for r in db.query(DatasetRecord.revenue).filter(DatasetRecord.dataset_id == dataset.id, DatasetRecord.version == 'A').all()]
    rev_b = [r[0] for r in db.query(DatasetRecord.revenue).filter(DatasetRecord.dataset_id == dataset.id, DatasetRecord.version == 'B').all()]
    
    t_res = calculate_welch_t_test(rev_a, rev_b, confidence_level)
    
    stats_res["t_stat_revenue"] = t_res["t_stat"]
    stats_res["p_value_revenue"] = t_res["p_value"]
    stats_res["revenue_significant"] = t_res["is_significant"]
    
    return stats_res

@router.get("/insights/{experiment_id}", response_model=InsightsResponse)
def get_insights(
    experiment_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    exp, dataset = get_experiment_dataset(experiment_id, current_user.id, db)
    
    # Get overall analytics
    summary = get_analytics_summary(db, dataset.id)
    if not summary:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No data found."
        )
        
    # Get significance
    n_a = summary["version_a"]["visitors"]
    x_a = summary["version_a"]["conversions"]
    n_b = summary["version_b"]["visitors"]
    x_b = summary["version_b"]["conversions"]
    stats_res = calculate_z_test(n_a, x_a, n_b, x_b, 95.0)
    
    is_sig = stats_res["is_significant"]
    uplift = summary["conversion_uplift"]
    cr_a = summary["version_a"]["conversion_rate"]
    cr_b = summary["version_b"]["conversion_rate"]
    
    insights = []
    
    # 1. Main Conversion rate insight
    if is_sig and uplift > 0:
        recommendation = "Deploy Version B (Variant)."
        action_item = "Initiate full rollout of Version B to 100% of traffic, as it shows a statistically significant improvement."
        insights.append(InsightItem(
            type="success",
            title="Significant Improvement Detected",
            message=f"Version B conversion rate ({cr_b:.2f}%) outperformed Version A ({cr_a:.2f}%) by {uplift:.1f}%. The statistical confidence exceeds 95%."
        ))
    elif is_sig and uplift < 0:
        recommendation = "Reject Version B. Retain Version A (Control)."
        action_item = "Stop the experiment. Do not implement Version B, as it shows a statistically significant decrease in performance."
        insights.append(InsightItem(
            type="warning",
            title="Significant Drop Detected",
            message=f"Version B conversion rate ({cr_b:.2f}%) dropped by {abs(uplift):.1f}% compared to Version A ({cr_a:.2f}%). Keep the Control group configuration."
        ))
    elif not is_sig and uplift > 0:
        recommendation = "Keep running the experiment or make a business-risk decision."
        action_item = "Continue running the experiment to gather more samples, as the current difference is not statistically significant."
        insights.append(InsightItem(
            type="info",
            title="Positive Trend, Insufficient Power",
            message=f"Version B conversion rate ({cr_b:.2f}%) is {uplift:.1f}% higher than Version A ({cr_a:.2f}%), but the observed difference is NOT statistically significant. This could be due to chance."
        ))
    else:
        recommendation = "Retain Version A (Control)."
        action_item = "Stop the experiment. Version B did not demonstrate any positive improvement over the control."
        insights.append(InsightItem(
            type="info",
            title="No Performance Improvement",
            message=f"Version B conversion rate ({cr_b:.2f}%) showed no positive uplift compared to Version A ({cr_a:.2f}%), and the difference is statistically insignificant."
        ))
        
    # 2. Revenue Impact Insight
    rev_a = summary["version_a"]["total_revenue"]
    rev_b = summary["version_b"]["total_revenue"]
    arpu_a = summary["version_a"]["avg_revenue_per_user"]
    arpu_b = summary["version_b"]["avg_revenue_per_user"]
    rev_uplift = summary["revenue_uplift"]
    
    if rev_a > 0 or rev_b > 0:
        if rev_uplift > 0:
            insights.append(InsightItem(
                type="success",
                title="Positive Revenue Impact",
                message=f"Version B generated an average of ${arpu_b:.2f} per user vs ${arpu_a:.2f} for Version A, a positive revenue impact of {rev_uplift:.1f}%."
            ))
        elif rev_uplift < 0:
            insights.append(InsightItem(
                type="warning",
                title="Negative Revenue Impact",
                message=f"Version B average revenue per user decreased by {abs(rev_uplift):.1f}% compared to Version A. Total revenue is lower by ${abs(rev_b - rev_a):,.2f}."
            ))
            
    # 3. Segment Insights
    segments = get_segment_analysis(db, dataset.id)
    for device in segments.get("by_device", []):
        if device["is_significant"] and device["improvement"] > 0:
            insights.append(InsightItem(
                type="success",
                title=f"Strong Performance on {device['segment_name']}",
                message=f"For {device['segment_name']} users, Version B showed a statistically significant improvement of {device['improvement']:.1f}%."
            ))
            
    for user_type in segments.get("by_user_type", []):
        if user_type["is_significant"] and user_type["improvement"] > 0:
            insights.append(InsightItem(
                type="success",
                title=f"Significant Lift for {user_type['segment_name']} Users",
                message=f"Version B outperformed Control for {user_type['segment_name']} users by {user_type['improvement']:.1f}% with high confidence."
            ))
            
    return {
        "recommendation": recommendation,
        "action_item": action_item,
        "insights": insights
    }
