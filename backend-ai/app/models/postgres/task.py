from sqlalchemy import Column, String, DateTime
from sqlalchemy.dialects.postgresql import UUID
from app.core.database import Base
from datetime import datetime
import uuid

class ComplianceTask(Base):
    __tablename__ = 'compliance_tasks'
    id              = Column(UUID(as_uuid=True),
                        primary_key=True, default=uuid.uuid4)
    title           = Column(String, nullable=False)
    obligation_type = Column(String)
    deadline        = Column(DateTime)
    status          = Column(String, default='todo')
    priority        = Column(String, default='medium')
    assigned_to     = Column(UUID(as_uuid=True))
    circular_id     = Column(String)
    org_id          = Column(UUID(as_uuid=True))
    created_at      = Column(DateTime, default=datetime.utcnow)
