import math
import pytest
from app.services.stats_engine import calculate_z_test, calculate_welch_t_test

def test_z_test_significance():
    # Large sample, clear significance:
    # A: 1000 visitors, 100 conversions (10%)
    # B: 1000 visitors, 150 conversions (15%)
    res = calculate_z_test(1000, 100, 1000, 150, 95.0)
    
    assert res["is_significant"] is True
    assert res["status_text"] == "Statistically Significant"
    assert res["p_value"] < 0.05
    assert res["z_score"] > 1.96

def test_z_test_insignificance():
    # Small sample, identical conversions:
    # A: 100 visitors, 10 conversions (10%)
    # B: 100 visitors, 11 conversions (11%)
    res = calculate_z_test(100, 10, 100, 11, 95.0)
    
    assert res["is_significant"] is False
    assert res["status_text"] == "Not Statistically Significant"
    assert res["p_value"] > 0.05
    assert res["z_score"] < 1.96

def test_z_test_division_by_zero():
    # Verify zero visitors handles division safely
    res = calculate_z_test(0, 0, 100, 10)
    assert res["is_significant"] is False
    assert res["z_score"] == 0.0
    assert res["p_value"] == 1.0

def test_welch_t_test():
    # Group A: lower values
    # Group B: higher values
    rev_a = [10.0, 12.0, 15.0, 9.0, 11.0]
    rev_b = [100.0, 120.0, 150.0, 90.0, 110.0]
    
    res = calculate_welch_t_test(rev_a, rev_b, 95.0)
    
    assert res["p_value"] < 0.05
    assert res["is_significant"] is True
    assert abs(res["t_stat"]) > 2.0
