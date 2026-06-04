import sys
from app.database import SessionLocal
from app.models import Experiment, User
from app.routes.reports import download_pdf_report

def main():
    print("Testing download_pdf_report endpoint directly...")
    db = SessionLocal()
    try:
        # Fetch demo experiment and owner user
        exp = db.query(Experiment).filter(Experiment.name == "SaaS Hero Headline Redesign").first()
        if not exp:
            print("Demo experiment not found!")
            sys.exit(1)
            
        user = db.query(User).filter(User.id == exp.owner_id).first()
        if not user:
            print("Owner user not found!")
            sys.exit(1)
            
        print(f"Calling download_pdf_report for experiment_id={exp.id}, user_id={user.id}...")
        response = download_pdf_report(
            experiment_id=exp.id,
            current_user=user,
            db=db
        )
        print("Success! Endpoint returned response.")
        print(f"Response status code: {response.status_code}")
        print(f"Content type: {response.media_type}")
        print(f"Content length: {len(response.body)} bytes")
        
    except Exception as e:
        print(f"Endpoint call failed: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
    finally:
        db.close()

if __name__ == "__main__":
    main()
