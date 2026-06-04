import pytest
import pandas as pd
from app.routes.data import clean_and_parse_df

def test_clean_and_parse_df_auto_detect():
    # Test CSV data with standard headers
    csv_bytes = b"user_id,version,converted,revenue,device_type,user_segment\n1,Control,0,0.0,Desktop,New\n2,Variant,1,10.5,Mobile,Returning\n"
    df, mapping = clean_and_parse_df(csv_bytes, "test.csv")
    
    assert set(df.columns) == {"user_id", "version", "converted", "device_type", "user_segment", "revenue"}
    assert df.shape[0] == 2
    assert df.loc[0, "version"] == "A"
    assert df.loc[1, "version"] == "B"
    assert bool(df.loc[0, "converted"]) is False
    assert bool(df.loc[1, "converted"]) is True
    assert df.loc[1, "revenue"] == 10.5
    assert mapping["user_id"] == "user_id"
    assert mapping["version"] == "version"
    assert mapping["converted"] == "converted"

def test_clean_and_parse_df_custom_mapping():
    # Test dataset with completely random headers
    csv_bytes = b"player_guid,group_assignment,did_purchase,rounds_played\nguid-123,gate_30,no,5\nguid-456,gate_45,yes,20\n"
    
    user_mapping = {
        "user_id": "player_guid",
        "version": "group_assignment",
        "converted": "did_purchase",
        "revenue": "rounds_played"
    }
    
    df, mapping = clean_and_parse_df(csv_bytes, "cookie_cats.csv", user_mapping=user_mapping)
    
    assert df.loc[0, "user_id"] == "guid-123"
    assert df.loc[0, "version"] == "A"  # gate_30 sorted alphabetically before gate_45
    assert df.loc[1, "version"] == "B"  # gate_45
    assert bool(df.loc[0, "converted"]) is False  # 'no' maps to False
    assert bool(df.loc[1, "converted"]) is True   # 'yes' maps to True
    assert df.loc[0, "revenue"] == 5.0
    assert df.loc[1, "revenue"] == 20.0
    
    assert mapping["user_id"] == "player_guid"
    assert mapping["version"] == "group_assignment"
    assert mapping["converted"] == "did_purchase"
    assert mapping["revenue"] == "rounds_played"

def test_clean_and_parse_df_missing_columns():
    csv_bytes = b"player_guid,group_assignment\nguid-123,gate_30\n"
    
    # Under upload workflow (raise_on_missing=True)
    with pytest.raises(Exception):
        clean_and_parse_df(csv_bytes, "test.csv", raise_on_missing=True)
        
    # Under preview workflow (raise_on_missing=False)
    df, mapping = clean_and_parse_df(csv_bytes, "test.csv", raise_on_missing=False)
    assert "version" in df.columns
    assert "user_id" not in df.columns  # because player_guid was not auto-mapped and rename is missing it
    assert "converted" not in df.columns  # missing
    assert "converted" not in mapping
