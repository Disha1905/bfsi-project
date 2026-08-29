from sqlalchemy import Column, String, DateTime, Float
from sqlalchemy.dialects.postgresql import UUID
from app.core.database import Base
from datetime import datetime
import uuid

class Transaction(Base):
    __tablename__ = 'transactions'
    id            = Column(UUID(as_uuid=True),
                      primary_key=True, default=uuid.uuid4)
    org_id        = Column(UUID(as_uuid=True))
    amount        = Column(Float)
    type          = Column(String)
    party         = Column(String)
    date          = Column(DateTime)
    anomaly_score = Column(Float, default=0.0)
    flag_level    = Column(String, default='Normal')
    created_at    = Column(DateTime, default=datetime.utcnow)
