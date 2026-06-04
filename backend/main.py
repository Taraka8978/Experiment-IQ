import datetime
import random
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import engine, Base, SessionLocal
from app.models import User, Experiment, Dataset, DatasetRecord
from app.auth import get_password_hash
from app.routes import auth, experiments, data, analytics, statistics, reports

# Create database tables
try:
    Base.metadata.create_all(bind=engine)
    print("Database IQ: Successfully created database schemas.")
except Exception as e:
    print(f"Database IQ: Error creating schemas: {e}")

app = FastAPI(title=settings.PROJECT_NAME, version="1.0.0")

# Setup CORS for React frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routes
app.include_router(auth.router, prefix="/api")
app.include_router(experiments.router, prefix="/api")
app.include_router(data.router, prefix="/api")
app.include_router(analytics.router, prefix="/api")
app.include_router(statistics.router, prefix="/api")
app.include_router(reports.router, prefix="/api")

@app.get("/")
def read_root():
    return {"message": "Welcome to ExperimentIQ API. Everything is running smoothly."}

# Auto-seed Demo data if the database is empty
@app.on_event("startup")
def seed_demo_data():
    db = SessionLocal()
    try:
        # Check if users already exist
        user_count = db.query(User).count()
        if user_count > 0:
            print("Database IQ: Database already has data. Skipping seeding.")
            return

        print("Database IQ: Seeding demo account and sample experiment...")
        
        # 1. Create Demo User
        demo_pw = get_password_hash("demopassword")
        demo_user = User(
            email="demo@experimentiq.com",
            hashed_password=demo_pw,
            full_name="Alex Mercer (Demo Analyst)"
        )
        db.add(demo_user)
        db.commit()
        db.refresh(demo_user)
        
        # 2. Create Demo Experiment
        demo_exp = Experiment(
            name="SaaS Hero Headline Redesign",
            description="Testing a value-driven hero headline ('Get Started in 5 Minutes') against our legacy feature-driven headline ('Fast and Extensible SaaS Platform'). Focus is on driving Sign-up conversions and initial subscription checkout revenue.",
            status="Completed",
            version_a="Control (Legacy Headline)",
            version_b="Variant (Value Headline)",
            start_date=datetime.datetime.utcnow() - datetime.timedelta(days=14),
            end_date=datetime.datetime.utcnow(),
            owner_id=demo_user.id
        )
        db.add(demo_exp)
        db.commit()
        db.refresh(demo_exp)
        
        # 3. Create Dataset entry
        dataset = Dataset(
            experiment_id=demo_exp.id,
            filename="hero_headline_ab_test.csv",
            row_count=300
        )
        db.add(dataset)
        db.commit()
        db.refresh(dataset)
        
        # 4. Generate records for 300 users
        # Control A: 150 users, 12% conversion rate, lower revenue average
        # Variant B: 150 users, 18.6% conversion rate (statistically significant), higher revenue
        records = []
        random.seed(42)  # For reproducible seeding
        
        # Slices
        devices = ["Desktop", "Mobile", "Tablet"]
        device_weights = [0.60, 0.32, 0.08]
        
        segments = ["New", "Returning"]
        segment_weights = [0.70, 0.30]
        
        # Control Group A
        for i in range(150):
            user_id = f"USR-A-{10000 + i}"
            device = random.choices(devices, weights=device_weights)[0]
            segment = random.choices(segments, weights=segment_weights)[0]
            
            # 12% conversion rate
            converted = random.random() < 0.12
            
            # Revenue: conversions have average $45, non-conversions $0
            revenue = 0.0
            if converted:
                revenue = random.normalvariate(45.0, 10.0)
                revenue = max(5.0, round(revenue, 2))
                
            records.append(DatasetRecord(
                dataset_id=dataset.id,
                user_id=user_id,
                version="A",
                converted=converted,
                device_type=device,
                user_segment=segment,
                revenue=revenue
            ))
            
        # Variant Group B
        for i in range(150):
            user_id = f"USR-B-{20000 + i}"
            device = random.choices(devices, weights=device_weights)[0]
            segment = random.choices(segments, weights=segment_weights)[0]
            
            # 18.6% conversion rate (statistically significant shift)
            converted = random.random() < 0.186
            
            # Revenue: conversions have average $58, non-conversions $0
            revenue = 0.0
            if converted:
                revenue = random.normalvariate(58.0, 12.0)
                revenue = max(5.0, round(revenue, 2))
                
            records.append(DatasetRecord(
                dataset_id=dataset.id,
                user_id=user_id,
                version="B",
                converted=converted,
                device_type=device,
                user_segment=segment,
                revenue=revenue
            ))
            
        db.bulk_save_objects(records)
        db.commit()
        
        print("Database IQ: Successfully seeded demo data!")
        
    except Exception as e:
        db.rollback()
        print(f"Database IQ: Seeding error: {e}")
    finally:
        db.close()
