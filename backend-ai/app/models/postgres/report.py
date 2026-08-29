from sqlalchemy import Column, String, DateTime
from sqlalchemy.dialects.postgresql import UUID
from app.core.database import Base
from datetime import datetime
import uuid

class Report(Base):
    __tablename__ = 'reports'
    id           = Column(UUID(as_uuid=True),
                     primary_key=True, default=uuid.uuid4)
    org_id       = Column(UUID(as_uuid=True))
    type         = Column(String)
    s3_url       = Column(String)
    generated_at = Column(DateTime, default=datetime.utcnow)
