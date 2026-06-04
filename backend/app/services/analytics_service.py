import pandas as pd
import numpy as np
from sqlalchemy.orm import Session
from app.models import DatasetRecord
from app.services.stats_engine import calculate_z_test, calculate_welch_t_test
from typing import Dict, Any, List

def get_df_from_records(db: Session, dataset_id: int) -> pd.DataFrame:
    """Helper to load dataset records from DB into a Pandas DataFrame."""
    records = db.query(DatasetRecord).filter(DatasetRecord.dataset_id == dataset_id).all()
    if not records:
        return pd.DataFrame(columns=['user_id', 'version', 'converted', 'device_type', 'user_segment', 'revenue'])
        
    data = [{
        'user_id': r.user_id,
        'version': r.version,
        'converted': int(r.converted),
        'device_type': r.device_type,
        'user_segment': r.user_segment,
        'revenue': float(r.revenue)
    } for r in records]
    
    return pd.DataFrame(data)

def get_analytics_summary(db: Session, dataset_id: int) -> Dict[str, Any]:
    """Calculate core metrics comparing Version A and Version B."""
    df = get_df_from_records(db, dataset_id)
    if df.empty:
        return {}
        
    # Group sizes and conversions
    summary = df.groupby('version').agg(
        visitors=('user_id', 'count'),
        conversions=('converted', 'sum'),
        total_revenue=('revenue', 'sum'),
        avg_revenue=('revenue', 'mean')
    ).to_dict(orient='index')
    
    # Standard values if versions don't exist
    for v in ['A', 'B']:
        if v not in summary:
            summary[v] = {'visitors': 0, 'conversions': 0, 'total_revenue': 0.0, 'avg_revenue': 0.0}
            
    a = summary['A']
    b = summary['B']
    
    # Calculate conversion rates
    cr_a = (a['conversions'] / a['visitors'] * 100.0) if a['visitors'] > 0 else 0.0
    cr_b = (b['conversions'] / b['visitors'] * 100.0) if b['visitors'] > 0 else 0.0
    
    # Uplift
    conv_uplift = ((cr_b - cr_a) / cr_a * 100.0) if cr_a > 0 else 0.0
    
    # Revenue Uplift
    arpu_a = a['avg_revenue']
    arpu_b = b['avg_revenue']
    rev_uplift = ((arpu_b - arpu_a) / arpu_a * 100.0) if arpu_a > 0 else 0.0
    
    return {
        "version_a": {
            "name": "Version A (Control)",
            "visitors": int(a['visitors']),
            "conversions": int(a['conversions']),
            "conversion_rate": float(cr_a),
            "total_revenue": float(a['total_revenue']),
            "avg_revenue_per_user": float(arpu_a)
        },
        "version_b": {
            "name": "Version B (Variant)",
            "visitors": int(b['visitors']),
            "conversions": int(b['conversions']),
            "conversion_rate": float(cr_b),
            "total_revenue": float(b['total_revenue']),
            "avg_revenue_per_user": float(arpu_b)
        },
        "conversion_uplift": float(conv_uplift),
        "revenue_uplift": float(rev_uplift),
        "absolute_conversion_diff": float(cr_b - cr_a),
        "total_visitors": int(df.shape[0]),
        "total_conversions": int(df['converted'].sum()),
        "total_revenue": float(df['revenue'].sum())
    }

def get_segment_analysis(db: Session, dataset_id: int) -> Dict[str, Any]:
    """Analyze conversion and revenue metrics sliced by Device Type and User Segment."""
    df = get_df_from_records(db, dataset_id)
    if df.empty:
        return {"by_device": [], "by_user_type": []}
        
    def analyze_slice(df_slice: pd.DataFrame, groupby_col: str) -> List[Dict[str, Any]]:
        results = []
        unique_segments = df_slice[groupby_col].dropna().unique()
        
        for segment in unique_segments:
            seg_df = df_slice[df_slice[groupby_col] == segment]
            
            # Versions
            df_a = seg_df[seg_df['version'] == 'A']
            df_b = seg_df[seg_df['version'] == 'B']
            
            n_a, x_a = len(df_a), df_a['converted'].sum()
            n_b, x_b = len(df_b), df_b['converted'].sum()
            
            cr_a = (x_a / n_a * 100.0) if n_a > 0 else 0.0
            cr_b = (x_b / n_b * 100.0) if n_b > 0 else 0.0
            
            rev_a = df_a['revenue'].sum() if n_a > 0 else 0.0
            rev_b = df_b['revenue'].sum() if n_b > 0 else 0.0
            
            improvement = ((cr_b - cr_a) / cr_a * 100.0) if cr_a > 0 else 0.0
            
            # Run Z-Test on this segment
            z_res = calculate_z_test(n_a, int(x_a), n_b, int(x_b))
            
            results.append({
                "segment_name": str(segment),
                "version_a_rate": float(cr_a),
                "version_b_rate": float(cr_b),
                "version_a_rev": float(rev_a),
                "version_b_rev": float(rev_b),
                "improvement": float(improvement),
                "is_significant": bool(z_res["is_significant"])
            })
            
        return results

    return {
        "by_device": analyze_slice(df, "device_type"),
        "by_user_type": analyze_slice(df, "user_segment")
    }

def get_trend_data(db: Session, dataset_id: int) -> List[Dict[str, Any]]:
    """
    Produce daily trends for chart visualizations. 
    Distributes records evenly over 14 days to simulate trendlines.
    """
    df = get_df_from_records(db, dataset_id)
    if df.empty:
        return []
        
    # We create 14 sub-segments to simulate a 2-week experiment running trend
    # Sort and split into 14 parts
    df = df.sample(frac=1, random_state=42).reset_index(drop=True)
    chunks = np.array_split(df, 14)
    
    trend_data = []
    
    # Running total variables
    cum_a_visitors = 0
    cum_a_conversions = 0
    cum_b_visitors = 0
    cum_b_conversions = 0
    cum_a_revenue = 0.0
    cum_b_revenue = 0.0
    
    for i, chunk in enumerate(chunks):
        day_str = f"Day {i+1}"
        
        # Split day chunk into A and B
        chunk_a = chunk[chunk['version'] == 'A']
        chunk_b = chunk[chunk['version'] == 'B']
        
        # Add to running aggregates to show cumulative trends
        cum_a_visitors += len(chunk_a)
        cum_a_conversions += chunk_a['converted'].sum()
        cum_a_revenue += chunk_a['revenue'].sum()
        
        cum_b_visitors += len(chunk_b)
        cum_b_conversions += chunk_b['converted'].sum()
        cum_b_revenue += chunk_b['revenue'].sum()
        
        # Calculate rates
        rate_a = (cum_a_conversions / cum_a_visitors * 100.0) if cum_a_visitors > 0 else 0.0
        rate_b = (cum_b_conversions / cum_b_visitors * 100.0) if cum_b_visitors > 0 else 0.0
        
        trend_data.append({
            "period": day_str,
            "version_a_rate": float(rate_a),
            "version_b_rate": float(rate_b),
            "version_a_revenue": float(cum_a_revenue),
            "version_b_revenue": float(cum_b_revenue)
        })
        
    return trend_data
