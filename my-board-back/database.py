from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# Docker-compose settings: user=postgres, password=postgres, db=mydb, port=5433
# Host is localhost because we run FastAPI on the host machine, connecting to Docker container port
SQLALCHEMY_DATABASE_URL = "postgresql://postgres:postgres@localhost:5433/mydb"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
