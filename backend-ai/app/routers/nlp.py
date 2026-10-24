from fastapi import APIRouter, Depends
from pydantic import BaseModel
from app.utils.nlp_engine import analyze_sentiment, extract_entities, classify_clause
from app.utils.auth import get_current_user

router = APIRouter()

class TextInput(BaseModel):
    text: str

@router.post('/sentiment')
def sentiment(body: TextInput, user=Depends(get_current_user)):
    return analyze_sentiment(body.text)

@router.post('/ner')
def ner(body: TextInput, user=Depends(get_current_user)):
    return extract_entities(body.text)

@router.post('/classify')
def classify(body: TextInput, user=Depends(get_current_user)):
    return classify_clause(body.text)
