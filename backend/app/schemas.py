from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime

# --- Token Schemas ---
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# --- User Schemas ---
class UserBase(BaseModel):
    email: str = Field(..., description="User email address")
    full_name: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

class UserResponse(UserBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

# --- Experiment Schemas ---
class ExperimentBase(BaseModel):
    name: str
    description: Optional[str] = None
    status: str = "Draft"  # Draft, Running, Completed, Archived
    version_a: str = "Control"
    version_b: str = "Variant"
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None

class ExperimentCreate(ExperimentBase):
    pass

class ExperimentUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    version_a: Optional[str] = None
    version_b: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None

class ExperimentResponse(ExperimentBase):
    id: int
    owner_id: int
    created_at: datetime
    has_dataset: bool = False

    class Config:
        from_attributes = True

# --- Dataset Schemas ---
class DatasetResponse(BaseModel):
    id: int
    experiment_id: int
    filename: str
    row_count: int
    uploaded_at: datetime

    class Config:
        from_attributes = True

# --- Analytics Schemas ---
class GroupMetrics(BaseModel):
    name: str
    visitors: int
    conversions: int
    conversion_rate: float  # Percentage
    total_revenue: float
    avg_revenue_per_user: float

class AnalyticsSummary(BaseModel):
    version_a: GroupMetrics
    version_b: GroupMetrics
    conversion_uplift: float     # Percentage change A to B
    revenue_uplift: float          # Percentage change
    absolute_conversion_diff: float # B - A
    total_visitors: int
    total_conversions: int
    total_revenue: float

class SegmentMetrics(BaseModel):
    segment_name: str  # e.g., 'Mobile', 'Desktop', 'New', 'Returning'
    version_a_rate: float
    version_b_rate: float
    version_a_rev: float
    version_b_rev: float
    improvement: float
    is_significant: bool = False

class SegmentAnalysisResponse(BaseModel):
    by_device: List[SegmentMetrics]
    by_user_type: List[SegmentMetrics]

class TrendDataPoint(BaseModel):
    period: str  # Date string
    version_a_rate: float
    version_b_rate: float
    version_a_revenue: float
    version_b_revenue: float

# --- Statistical Significance Schemas ---
class StatsResultResponse(BaseModel):
    null_hypothesis: str
    alternative_hypothesis: str
    z_score: float
    p_value: float
    confidence_level: float  # e.g. 95.0
    alpha: float            # e.g. 0.05
    is_significant: bool
    status_text: str        # "Statistically Significant" or "Not Statistically Significant"
    conf_interval_a: List[float] # [lower, upper]
    conf_interval_b: List[float] # [lower, upper]
    t_stat_revenue: Optional[float] = None
    p_value_revenue: Optional[float] = None
    revenue_significant: Optional[bool] = None

# --- Insights Schemas ---
class InsightItem(BaseModel):
    type: str  # success, warning, info
    title: str
    message: str

class InsightsResponse(BaseModel):
    recommendation: str
    action_item: str
    insights: List[InsightItem]
