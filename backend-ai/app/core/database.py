from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from pymongo import MongoClient
import redis
from app.core.config import settings

engine = create_engine(settings.DATABASE_URL)
SessionLocal = sessionmaker(
    autocommit=False, autoflush=False, bind=engine
)
Base = declarative_base()

def create_tables():
    Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

mongo_client = MongoClient(settings.MONGODB_URI)
mongo_db = mongo_client['bfsi_compliance']

circulars_collection     = mongo_db['regulatory_documents']
chunks_collection        = mongo_db['circular_chunks']
notifications_collection = mongo_db['notifications']
chat_history_collection  = mongo_db['chat_history']

redis_client = redis.from_url(
    settings.REDIS_URL, decode_responses=True
)
