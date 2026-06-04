import sys
from app.database import SessionLocal
from app.models import Experiment, Dataset
from app.services.analytics_service import get_analytics_summary
from app.routes.statistics import get_significance, get_insights
from app.services.report_generator import generate_pdf_report

def main():
    print("Testing PDF report generation pipeline...")
    db = SessionLocal()
    try:
        # Fetch the seeded demo experiment
        exp = db.query(Experiment).filter(Experiment.name == "SaaS Hero Headline Redesign").first()
        if not exp:
            print("Demo experiment not found in database! Make sure backend has been run once to seed.")
            sys.exit(1)
            
        dataset = db.query(Dataset).filter(Dataset.experiment_id == exp.id).first()
        if not dataset:
            print("Dataset not found for demo experiment!")
            sys.exit(1)
            
        print("Gathering data...")
        summary = get_analytics_summary(db, dataset.id)
        # Mock dependencies or call directly (we need mock current_user for route functions, 
        # so let's calculate stats and insights directly or simulate)
        # We can calculate stats using significance logic directly
        from app.services.stats_engine import calculate_z_test, calculate_welch_t_test
        n_a = summary["version_a"]["visitors"]
        x_a = summary["version_a"]["conversions"]
        n_b = summary["version_b"]["visitors"]
        x_b = summary["version_b"]["conversions"]
        stats = calculate_z_test(n_a, x_a, n_b, x_b, 95.0)
        
        # Welch T-test
        from app.models import DatasetRecord
        rev_a = [r[0] for r in db.query(DatasetRecord.revenue).filter(DatasetRecord.dataset_id == dataset.id, DatasetRecord.version == 'A').all()]
        rev_b = [r[0] for r in db.query(DatasetRecord.revenue).filter(DatasetRecord.dataset_id == dataset.id, DatasetRecord.version == 'B').all()]
        t_res = calculate_welch_t_test(rev_a, rev_b, 95.0)
        stats["t_stat_revenue"] = t_res["t_stat"]
        stats["p_value_revenue"] = t_res["p_value"]
        stats["revenue_significant"] = t_res["is_significant"]
        
        # Insights mock/call
        from app.routes.statistics import get_insights
        # We can build a mock insights dict matching get_insights output structure
        insights = {
            "recommendation": "Deploy Version B (Variant).",
            "action_item": "Initiate full rollout of Version B to 100% of traffic.",
            "insights": [
                {"type": "success", "title": "Significant Improvement", "message": "Version B outperformed Version A by 18.4%."}
            ]
        }
        
        print("Running generate_pdf_report...")
        pdf_bytes = generate_pdf_report(exp.name, summary, stats, insights)
        print(f"Success! Generated PDF report bytes: {len(pdf_bytes)} bytes.")
        
    except Exception as e:
        print(f"PDF generation failed: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
    finally:
        db.close()

if __name__ == "__main__":
    main()
