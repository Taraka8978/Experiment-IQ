import sys
from datetime import datetime
from app.database import SessionLocal, engine, Base
from app.models import User, Experiment

def main():
    print("Testing Experiment creation in database...")
    db = SessionLocal()
    try:
        # Create a temporary user first
        user = User(
            email="test_exp_user@example.com",
            hashed_password="somehashedpassword",
            full_name="Exp Tester"
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        print(f"Created temp user with ID: {user.id}")

        # Attempt to insert experiment
        print("Attempting to insert experiment...")
        exp = Experiment(
            name="Test Experiment",
            description="Hypothesis test",
            status="Draft",
            version_a="Control",
            version_b="Variant",
            start_date=datetime.utcnow(),
            end_date=datetime.utcnow(),
            owner_id=user.id
        )
        db.add(exp)
        db.commit()
        db.refresh(exp)
        print(f"Success! Inserted experiment with ID: {exp.id}")
        
        # Clean up
        db.delete(exp)
        db.delete(user)
        db.commit()
        print("Cleaned up database successfully.")
        
    except Exception as e:
        print(f"Database operation failed: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    main()
