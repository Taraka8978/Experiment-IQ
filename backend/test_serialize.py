import sys
from app.database import SessionLocal, engine, Base
from app.models import User, Experiment
from app.schemas import ExperimentResponse

def main():
    print("Testing serialization of Experiment model using Pydantic...")
    db = SessionLocal()
    try:
        # Clean up duplicate test user if left over from previous run
        existing = db.query(User).filter(User.email == "test_serial_user@example.com").first()
        if existing:
            db.delete(existing)
            db.commit()

        # Create a temp user and experiment
        user = User(
            email="test_serial_user@example.com",
            hashed_password="somehashedpassword",
            full_name="Serial Tester"
        )
        db.add(user)
        db.commit()
        db.refresh(user)

        exp = Experiment(
            name="Serialization Test Experiment",
            description="Testing Pydantic schema outputs",
            status="Draft",
            version_a="Control",
            version_b="Variant",
            owner_id=user.id
        )
        db.add(exp)
        db.commit()
        db.refresh(exp)
        
        # Test Pydantic validation
        print("Parsing model into Pydantic schema...")
        pydantic_exp = ExperimentResponse.model_validate(exp)
        print("Pydantic JSON conversion:")
        print(pydantic_exp.model_dump_json())
        print("Serialization test PASSED successfully!")
        
        # Clean up
        db.delete(exp)
        db.delete(user)
        db.commit()
        
    except Exception as e:
        print(f"Serialization failed: {e}")
        db.rollback()
        sys.exit(1)
    finally:
        db.close()

if __name__ == "__main__":
    main()
