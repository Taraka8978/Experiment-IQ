import math
import numpy as np
import scipy.stats as stats
from typing import Dict, Any, List

def calculate_z_test(
    n_a: int, x_a: int, 
    n_b: int, x_b: int, 
    confidence_level_pct: float = 95.0
) -> Dict[str, Any]:
    """
    Perform a two-proportion Z-test.
    - n_a, n_b: sample sizes (visitors)
    - x_a, x_b: number of conversions
    - confidence_level_pct: confidence level in percentage (e.g. 95)
    """
    alpha = 1 - (confidence_level_pct / 100.0)
    
    # Avoid Division by Zero
    if n_a == 0 or n_b == 0:
        return {
            "null_hypothesis": "Conversion rate of A equals Conversion rate of B",
            "alternative_hypothesis": "Conversion rate of A does not equal Conversion rate of B",
            "z_score": 0.0,
            "p_value": 1.0,
            "confidence_level": confidence_level_pct,
            "alpha": alpha,
            "is_significant": False,
            "status_text": "Not Statistically Significant",
            "conf_interval_a": [0.0, 0.0],
            "conf_interval_b": [0.0, 0.0]
        }
        
    p_a = x_a / n_a
    p_b = x_b / n_b
    
    # Combined conversion rate
    p_pooled = (x_a + x_b) / (n_a + n_b)
    
    # Standard Error (Pooled)
    se_pooled = 0.0
    if p_pooled > 0 and p_pooled < 1:
        se_pooled = math.sqrt(p_pooled * (1 - p_pooled) * ((1 / n_a) + (1 / n_b)))
        
    # Calculate Z-score
    if se_pooled > 0:
        z_score = (p_b - p_a) / se_pooled
    else:
        z_score = 0.0
        
    # Two-tailed P-value
    p_value = 2 * (1 - stats.norm.cdf(abs(z_score)))
    
    # Check significance
    is_significant = p_value < alpha
    status_text = "Statistically Significant" if is_significant else "Not Statistically Significant"
    
    # Confidence intervals for each group
    # z critical value
    z_critical = stats.norm.ppf(1 - alpha / 2)
    
    se_a = math.sqrt((p_a * (1 - p_a)) / n_a) if p_a > 0 else 0
    se_b = math.sqrt((p_b * (1 - p_b)) / n_b) if p_b > 0 else 0
    
    conf_interval_a = [
        max(0.0, p_a - z_critical * se_a),
        min(1.0, p_a + z_critical * se_a)
    ]
    
    conf_interval_b = [
        max(0.0, p_b - z_critical * se_b),
        min(1.0, p_b + z_critical * se_b)
    ]
    
    return {
        "null_hypothesis": f"Conversion rate of {p_b:.4f} is equal to Conversion rate of {p_a:.4f}",
        "alternative_hypothesis": f"Conversion rate of {p_b:.4f} is different from Conversion rate of {p_a:.4f}",
        "z_score": float(z_score),
        "p_value": float(p_value),
        "confidence_level": confidence_level_pct,
        "alpha": alpha,
        "is_significant": bool(is_significant),
        "status_text": status_text,
        "conf_interval_a": [float(i) for i in conf_interval_a],
        "conf_interval_b": [float(i) for i in conf_interval_b]
    }

def calculate_welch_t_test(
    revenue_a: List[float], 
    revenue_b: List[float],
    confidence_level_pct: float = 95.0
) -> Dict[str, Any]:
    """
    Perform Welch's T-Test for comparison of two independent continuous distributions (Revenue).
    """
    alpha = 1 - (confidence_level_pct / 100.0)
    
    if len(revenue_a) < 2 or len(revenue_b) < 2:
        return {
            "t_stat": 0.0,
            "p_value": 1.0,
            "is_significant": False
        }
        
    t_stat, p_value = stats.ttest_ind(revenue_b, revenue_a, equal_var=False)
    
    # If standard error is 0, t_stat might be nan
    if np.isnan(t_stat):
        t_stat = 0.0
        p_value = 1.0
        
    return {
        "t_stat": float(t_stat),
        "p_value": float(p_value),
        "is_significant": bool(p_value < alpha)
    }
