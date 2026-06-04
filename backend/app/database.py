import urllib.parse
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from app.config import settings

Base = declarative_base()

def init_engine():
    db_url = settings.DATABASE_URL
    # Try MySQL first if the database URL specifies mysql
    if db_url.startswith("mysql"):
        try:
            import pymysql
            # Parse database URL components to check/create the schema directly in MySQL
            # mysql+pymysql://user:pass@host:port/dbname
            clean_url = db_url.replace("mysql+pymysql://", "")
            auth, host_port_db = clean_url.split("@")
            username, password = auth.split(":") if ":" in auth else (auth, "")
            
            # Decode password if it is URL encoded
            password = urllib.parse.unquote(password)
            
            host_port_db_parts = host_port_db.split("/")
            host_port = host_port_db_parts[0]
            db_name = host_port_db_parts[1] if len(host_port_db_parts) > 1 else "experiment_iq"
            
            host = host_port.split(":")[0]
            port = int(host_port.split(":")[1]) if ":" in host_port else 3306
            
            # Connect to MySQL server without selecting a DB to create the database if not exists
            conn = pymysql.connect(
                host=host,
                user=username,
                password=password,
                port=port,
                connect_timeout=3
            )
            cursor = conn.cursor()
            cursor.execute(f"CREATE DATABASE IF NOT EXISTS `{db_name}`")
            cursor.close()
            conn.close()
            
            engine = create_engine(db_url, pool_pre_ping=True)
            # Verify connectivity
            with engine.connect() as connection:
                pass
            print(f"Database IQ: Successfully connected to MySQL database '{db_name}'")
            return engine
        except Exception as e:
            print(f"Database IQ: MySQL connection failed ({e}). Falling back to SQLite.")
            
    # SQLite Fallback
    sqlite_url = settings.SQLITE_FALLBACK_URL
    engine = create_engine(
        sqlite_url, 
        connect_args={"check_same_thread": False} if sqlite_url.startswith("sqlite") else {}
    )
    print("Database IQ: Connected to SQLite database.")
    return engine

engine = init_engine()
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
