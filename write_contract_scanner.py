code = """from fastapi import APIRouter, UploadFile, File, Depends
from app.utils.nlp_engine import classify_clause
from app.utils.auth import get_current_user
import pdfplumber, io

router = APIRouter(tags=["Contract Scanner"])

def split_into_chunks(text, max_words=30):
    words = text.split()
    chunks = []
    for i in range(0, len(words), max_words):
        chunk = " ".join(words[i:i+max_words])
        if chunk.strip():
            chunks.append(chunk.strip())
    return chunks

@router.post("/scan")
async def scan_contract(file: UploadFile = File(...), user=Depends(get_current_user)):
    contents = await file.read()
    text = ""
    with pdfplumber.open(io.BytesIO(contents)) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + " "

    if not text.strip():
        return {"error": "Could not extract text from PDF", "results": []}

    chunks = split_into_chunks(text, max_words=30)
    results = []
    risk_labels = ["Penalty and Enforcement", "Indemnity and Liability", "Data Privacy"]

    for chunk in chunks[:50]:
        result = classify_clause(chunk)
        entry = {
            "text": chunk,
            "clause_type": result["clause_type"],
            "confidence": round(result["confidence"], 2),
            "flagged": result["clause_type"] in risk_labels
        }
        results.append(entry)

    flagged = [r for r in results if r["flagged"]]
    return {
        "total_chunks": len(results),
        "total_flagged": len(flagged),
        "filename": file.filename,
        "results": results
    }
"""

with open("backend-ai/app/routers/contract_scanner.py", "w", encoding="utf-8") as f:
    f.write(code)
print("contract_scanner.py created")
