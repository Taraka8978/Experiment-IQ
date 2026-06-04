import io
import pandas as pd
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Experiment, Dataset, DatasetRecord, User
from app.schemas import DatasetResponse
from app.auth import get_current_user
from typing import List, Dict, Any

router = APIRouter(prefix="/data", tags=["Data Upload"])

import json
from typing import List, Dict, Any, Optional
from fastapi import Form

def clean_and_parse_df(
    file_bytes: bytes, 
    filename: str, 
    user_mapping: Optional[Dict[str, str]] = None,
    raise_on_missing: bool = True
) -> tuple[pd.DataFrame, Dict[str, str]]:
    """Helper to parse CSV or Excel bytes into a standardized Pandas DataFrame using auto or user mapping."""
    try:
        if filename.endswith(".csv"):
            try:
                df = pd.read_csv(io.BytesIO(file_bytes), encoding="utf-8")
            except UnicodeDecodeError:
                try:
                    df = pd.read_csv(io.BytesIO(file_bytes), encoding="latin-1")
                except UnicodeDecodeError:
                    df = pd.read_csv(io.BytesIO(file_bytes), encoding="utf-16")
        elif filename.endswith((".xls", ".xlsx")):
            df = pd.read_excel(io.BytesIO(file_bytes))
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Unsupported file format. Please upload CSV or Excel (.xlsx) files."
            )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to parse file: {str(e)}"
        )
        
    if df.empty:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The uploaded file is empty."
        )

    col_mapping = {} # maps raw_col -> target_field
    
    # If user-defined mapping is provided, apply it.
    if user_mapping:
        # user_mapping is expected to be target_field -> raw_col (e.g. {"converted": "retention_1"})
        for target_field, raw_col in user_mapping.items():
            if raw_col in df.columns:
                col_mapping[raw_col] = target_field
    else:
        # Standard auto-detection: Pass 1
        for col in df.columns:
            col_lower = col.lower().strip().replace(" ", "_")
            if "user_id" in col_lower or "userid" in col_lower or col_lower == "id":
                col_mapping[col] = "user_id"
            elif "version" in col_lower or "group" in col_lower:
                col_mapping[col] = "version"
            elif "converted" in col_lower or "conv" in col_lower:
                col_mapping[col] = "converted"
            elif "device" in col_lower:
                col_mapping[col] = "device_type"
            elif "segment" in col_lower:
                col_mapping[col] = "user_segment"
            elif "revenue" in col_lower or "rev" in col_lower or "spend" in col_lower:
                col_mapping[col] = "revenue"
                
        # Gaming / specialized datasets mapping: Pass 2
        for col in df.columns:
            if col in col_mapping:
                continue
            col_lower = col.lower().strip().replace(" ", "_")
            
            # Map retention metrics to 'converted'
            if "converted" not in col_mapping.values():
                if "retention_1" in col_lower or "retention1" in col_lower or col_lower == "retention":
                    col_mapping[col] = "converted"
                elif "retention_7" in col_lower or "retention7" in col_lower:
                    col_mapping[col] = "converted"
                    
            # Map game rounds or engagement metrics to 'revenue'
            if "revenue" not in col_mapping.values():
                if "gamerounds" in col_lower or "game_rounds" in col_lower or "rounds" in col_lower or "score" in col_lower:
                    col_mapping[col] = "revenue"
                    
    # Generate final target_mapping dictionary mapping target -> raw
    target_mapping = {}
    for raw, target in col_mapping.items():
        target_mapping[target] = raw
        
    df_renamed = df.rename(columns=col_mapping)
    
    # Required columns check
    required = ["user_id", "version", "converted"]
    missing = [col for col in required if col not in df_renamed.columns]
    
    if missing and raise_on_missing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Missing required columns in dataset: {', '.join(missing)}. Detected columns: {list(df.columns)}"
        )
        
    # Process mapped columns if present
    if "user_id" in df_renamed.columns:
        df_renamed["user_id"] = df_renamed["user_id"].astype(str)
        
    if "version" in df_renamed.columns:
        df_renamed["version"] = df_renamed["version"].astype(str).str.strip()
        unique_versions = df_renamed["version"].unique()
        if len(unique_versions) > 2:
            df_renamed = df_renamed[df_renamed["version"].isin(unique_versions[:2])]
        unique_sorted = sorted(df_renamed["version"].unique())
        if len(unique_sorted) == 2:
            version_map = {unique_sorted[0]: "A", unique_sorted[1]: "B"}
            df_renamed["version"] = df_renamed["version"].map(version_map)
        elif len(unique_sorted) == 1:
            version_map = {unique_sorted[0]: "A"}
            df_renamed["version"] = df_renamed["version"].map(version_map)

    if "converted" in df_renamed.columns:
        # Helper to convert arbitrary values to boolean
        def to_bool(val):
            if pd.isna(val):
                return False
            val_str = str(val).strip().lower()
            if val_str in ("true", "1", "yes", "y", "success", "converted", "1.0"):
                return True
            if val_str in ("false", "0", "no", "n", "failed", "control", "0.0"):
                return False
            try:
                # Handle numeric check
                return float(val) > 0
            except (ValueError, TypeError):
                return False
        df_renamed["converted"] = df_renamed["converted"].apply(to_bool)
        
    if "device_type" not in df_renamed.columns:
        df_renamed["device_type"] = "Unknown"
    else:
        df_renamed["device_type"] = df_renamed["device_type"].fillna("Unknown").astype(str)
        
    if "user_segment" not in df_renamed.columns:
        df_renamed["user_segment"] = "Unknown"
    else:
        df_renamed["user_segment"] = df_renamed["user_segment"].fillna("Unknown").astype(str)
        
    if "revenue" not in df_renamed.columns:
        df_renamed["revenue"] = 0.0
    else:
        df_renamed["revenue"] = pd.to_numeric(df_renamed["revenue"].fillna(0.0), errors="coerce").fillna(0.0)
        
    return df_renamed, target_mapping

@router.post("/preview")
async def preview_data(
    file: UploadFile = File(...),
    mapping: Optional[str] = Form(None),
    current_user: User = Depends(get_current_user)
):
    """Stateless upload preview of CSV or Excel columns and row counts."""
    file_bytes = await file.read()
    
    # Try parsing mapping JSON if sent
    user_mapping = None
    if mapping:
        try:
            user_mapping = json.loads(mapping)
        except Exception:
            pass
            
    # Try parsing dataframe structure raw
    try:
        if file.filename.endswith(".csv"):
            try:
                df_raw = pd.read_csv(io.BytesIO(file_bytes), encoding="utf-8")
            except UnicodeDecodeError:
                try:
                    df_raw = pd.read_csv(io.BytesIO(file_bytes), encoding="latin-1")
                except UnicodeDecodeError:
                    df_raw = pd.read_csv(io.BytesIO(file_bytes), encoding="utf-16")
        elif file.filename.endswith((".xls", ".xlsx")):
            df_raw = pd.read_excel(io.BytesIO(file_bytes))
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Unsupported file format. Please upload CSV or Excel (.xlsx) files."
            )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to parse file: {str(e)}"
        )
        
    if df_raw.empty:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The uploaded file is empty."
        )
        
    # Get cleaned dataframe and mapping results
    df_clean, final_mapping = clean_and_parse_df(
        file_bytes, 
        file.filename, 
        user_mapping=user_mapping,
        raise_on_missing=False
    )
    
    # Calculate preview rows in raw formatting
    preview_rows = df_raw.head(10).to_dict(orient="records")
    
    # Calculate conversion metrics if column available
    total_conversions = 0
    overall_conversion_rate = 0.0
    if "converted" in df_clean.columns:
        total_conversions = int(df_clean["converted"].sum())
        overall_conversion_rate = float(df_clean["converted"].mean() * 100.0)
        
    total_revenue = 0.0
    if "revenue" in df_clean.columns:
        total_revenue = float(df_clean["revenue"].sum())
        
    required = ["user_id", "version", "converted"]
    missing_required = [field for field in required if field not in final_mapping]
    
    summary = {
        "filename": file.filename,
        "total_rows": int(df_raw.shape[0]),
        "columns": list(df_raw.columns),
        "preview": preview_rows,
        "detected_mapping": final_mapping,
        "missing_required": missing_required,
        "metrics_summary": {
            "total_conversions": total_conversions,
            "overall_conversion_rate": overall_conversion_rate,
            "total_revenue": total_revenue
        }
    }
    
    return summary

@router.post("/upload/{experiment_id}", response_model=DatasetResponse)
async def upload_dataset(
    experiment_id: int,
    file: UploadFile = File(...),
    mapping: Optional[str] = Form(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Upload data file and commit it to MySQL database using optional custom column mapping."""
    # Ensure experiment belongs to user
    exp = db.query(Experiment).filter(
        Experiment.id == experiment_id, 
        Experiment.owner_id == current_user.id
    ).first()
    
    if not exp:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Experiment not found or access denied."
        )
        
    # Read mapping
    user_mapping = None
    if mapping:
        try:
            user_mapping = json.loads(mapping)
        except Exception:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid mapping JSON specification."
            )
            
    # Read and parse with raise_on_missing=True
    file_bytes = await file.read()
    df, final_mapping = clean_and_parse_df(
        file_bytes, 
        file.filename, 
        user_mapping=user_mapping,
        raise_on_missing=True
    )
    
    # Remove existing datasets if any
    existing_datasets = db.query(Dataset).filter(Dataset.experiment_id == experiment_id).all()
    for d in existing_datasets:
        db.delete(d)
    db.commit()
    
    # Create dataset row
    dataset = Dataset(
        experiment_id=experiment_id,
        filename=file.filename,
        row_count=int(df.shape[0])
    )
    db.add(dataset)
    db.commit()
    db.refresh(dataset)
    
    # Bulk insert records
    records_to_insert = []
    for _, row in df.iterrows():
        records_to_insert.append({
            "dataset_id": dataset.id,
            "user_id": str(row["user_id"]),
            "version": str(row["version"]),
            "converted": bool(row["converted"]),
            "device_type": str(row["device_type"]),
            "user_segment": str(row["user_segment"]),
            "revenue": float(row["revenue"])
        })
        
    db.bulk_insert_mappings(DatasetRecord, records_to_insert)
    
    # Update experiment status to running if it was a draft
    if exp.status == "Draft":
        exp.status = "Running"
        
    db.commit()
    db.refresh(dataset)
    
    return dataset

