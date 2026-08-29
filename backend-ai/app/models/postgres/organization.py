from sqlalchemy import Column, String, DateTime
from sqlalchemy.dialects.postgresql import UUID
from app.core.database import Base
from datetime import datetime
import uuid

class Organization(Base):
    __tablename__ = 'organizations'
    id                = Column(UUID(as_uuid=True),
                          primary_key=True, default=uuid.uuid4)
    name              = Column(String, nullable=False)
    sector            = Column(String)
    subscription_tier = Column(String, default='basic')
    created_at        = Column(DateTime, default=datetime.utcnow)
