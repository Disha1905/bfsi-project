from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import JSONResponse
import os, shutil, uuid

router = APIRouter(prefix="/api/v1/upload", tags=["Upload"])
UPLOAD_DIR = "uploaded_docs"
os.makedirs(UPLOAD_DIR, exist_ok=True)

def index_text_to_faiss(text, filename):
    try:
        from sentence_transformers import SentenceTransformer
        import faiss, pickle, numpy as np
        model = SentenceTransformer("all-MiniLM-L6-v2")
        os.makedirs("faiss_index", exist_ok=True)
        chunks = [text[i:i+500] for i in range(0,len(text),500) if text[i:i+500].strip()]
        if not chunks: return 0
        embeddings = model.encode(chunks)
        dim = embeddings.shape[1]
        ip = "faiss_index/index.faiss"
        mp = "faiss_index/metadata.pkl"
        if os.path.exists(ip) and os.path.exists(mp):
            index = faiss.read_index(ip)
            with open(mp,"rb") as f: metadata = pickle.load(f)
        else:
            index = faiss.IndexFlatL2(dim); metadata = []
        index.add(np.array(embeddings).astype("float32"))
        metadata.extend([{"text":c,"source":filename} for c in chunks])
        faiss.write_index(index, ip)
        with open(mp,"wb") as f: pickle.dump(metadata,f)
        return len(chunks)
    except Exception as e:
        raise HTTPException(status_code=500, detail="Indexing failed: "+str(e))

@router.post("")
async def upload_document(file: UploadFile = File(...)):
    allowed = [".txt",".pdf",".md",".csv"]
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in allowed:
        raise HTTPException(status_code=400, detail="Only .txt .pdf .md .csv allowed")
    save_path = os.path.join(UPLOAD_DIR, str(uuid.uuid4())+ext)
    with open(save_path,"wb") as f: shutil.copyfileobj(file.file, f)
    text = ""
    if ext == ".pdf":
        try:
            import PyPDF2
            with open(save_path,"rb") as f:
                reader = PyPDF2.PdfReader(f)
                for page in reader.pages: text += page.extract_text() or ""
        except Exception:
            raise HTTPException(status_code=500, detail="PDF parsing failed")
    else:
        with open(save_path,"r",encoding="utf-8",errors="ignore") as f: text = f.read()
    chunks_added = index_text_to_faiss(text, file.filename)
    return JSONResponse({"message":"Uploaded and indexed","filename":file.filename,"chunks_added":chunks_added,"status":"indexed"})

@router.get("/list")
async def list_documents():
    if not os.path.exists("faiss_index/metadata.pkl"):
        return {"documents":[],"total_chunks":0}
    import pickle
    with open("faiss_index/metadata.pkl","rb") as f: metadata = pickle.load(f)
    return {"documents":list(set(m["source"] for m in metadata)),"total_chunks":len(metadata)}
