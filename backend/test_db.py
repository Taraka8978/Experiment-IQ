import sys
from app.database import SessionLocal, engine, Base
from app.models import User
from app.auth import get_password_hash

def main():
    print("Testing DB connection...")
    try:
        Base.metadata.create_all(bind=engine)
        print("Tables created successfully.")
    except Exception as e:
        print(f"Error creating tables: {e}")
        sys.exit(1)
        
    db = SessionLocal()
    try:
        # Test User creation
        print("Attempting to insert test user...")
        hashed_pw = get_password_hash("testpassword")
        user = User(
            email="test_signup@example.com",
            hashed_password=hashed_pw,
            full_name="Test User"
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        print(f"Success! Inserted user with ID: {user.id}")
        
        # Clean up
        db.delete(user)
        db.commit()
        print("Cleaned up test user successfully.")
    except Exception as e:
        print(f"Transaction failed: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    main()
