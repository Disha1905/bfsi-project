from fastapi import APIRouter, UploadFile, File, Form
from app.utils.rag_engine import RAGEngine

router = APIRouter(prefix="/api/v1/upload", tags=["Upload"])
_engine = None

def _get_engine():
    global _engine
    if _engine is None:
        _engine = RAGEngine()
    return _engine

@router.post("/circular-pdf")
async def upload_circular_pdf(
    file: UploadFile = File(...),
    circular_id: str = Form("RBI/PDF/2026"),
    regulator: str = Form("RBI"),
    title: str = Form("Uploaded Regulatory Circular"),
):
    pdf_bytes = await file.read()
    result = _get_engine().ingest_pdf_bytes(
        pdf_bytes=pdf_bytes,
        circular_id=circular_id,
        regulator=regulator,
        title=title,
    )
    return {"filename": file.filename, **result}
