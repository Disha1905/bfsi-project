from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional
from app.utils.auth import get_current_user

router = APIRouter()

class ChatRequest(BaseModel):
    question: str
    session_id: Optional[str] = None

class IngestRequest(BaseModel):
    file_path: Optional[str] = None

@router.post('/chat')
def chat(body: ChatRequest, user=Depends(get_current_user)):
    try:
        from app.utils.rag_engine import RAGEngine
        rag = RAGEngine()
        answer = rag.query(body.question)
        return {'answer': answer, 'question': body.question, 'model': 'llama3'}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post('/ingest')
def ingest(user=Depends(get_current_user)):
    try:
        from app.utils.rag_engine import RAGEngine
        rag = RAGEngine()
        result = rag.ingest_documents()
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get('/models')
def get_models(user=Depends(get_current_user)):
    return {
        'models': [
            {'name': 'llama3', 'type': 'LLM', 'status': 'active'},
            {'name': 'IsolationForest', 'type': 'Anomaly Detection', 'status': 'active'},
            {'name': 'XGBoost', 'type': 'Risk Scoring', 'status': 'active'},
            {'name': 'all-MiniLM-L6-v2', 'type': 'Embeddings', 'status': 'active'},
        ]
    }
