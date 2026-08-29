from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional

router = APIRouter(
    prefix='/api/v1/qa', tags=['Q&A']
)

class QueryRequest(BaseModel):
    question: str
    regulator: Optional[str] = None
    date_from: Optional[str] = None

class FeedbackRequest(BaseModel):
    query_id: str
    rating: str

@router.post('/query')
async def query_rag(payload: QueryRequest):
    return {
        'answer': 'RAG pipeline to be connected',
        'sources': [],
        'confidence': 0.0,
        'query_id': 'sample-id'
    }

@router.post('/feedback')
async def submit_feedback(payload: FeedbackRequest):
    return {'message': 'Feedback recorded'}

@router.get('/history')
async def get_history():
    return {'history': []}
