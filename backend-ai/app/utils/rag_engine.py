import os
import requests
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
from langchain_community.document_loaders import DirectoryLoader, TextLoader
from langchain.text_splitter import RecursiveCharacterTextSplitter


class RAGEngine:
    def __init__(self):
        self.kb_path = "data_ingestion/knowledge_base"
        self.index_path = "faiss_index"
        self.embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
        self.vector_store = None

    def ingest_docs(self):
        """Reads files from knowledge_base folder and builds FAISS index."""
        os.makedirs(self.kb_path, exist_ok=True)

        # Load text files
        loader = DirectoryLoader(
            self.kb_path,
            glob="**/*.txt",
            loader_cls=TextLoader
        )
        docs = loader.load()

        if not docs:
            return "No documents found in knowledge_base folder."

        # Split into small chunks
        splitter = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=50)
        chunks = splitter.split_documents(docs)

        # Build FAISS index and save it
        self.vector_store = FAISS.from_documents(chunks, self.embeddings)
        self.vector_store.save_local(self.index_path)
        return f"Success: Ingested {len(chunks)} chunks from {len(docs)} documents."

    def query(self, user_question: str, regulator: str = "All"):
        """Search knowledge base and get answer from Llama3."""

        # If FAISS index exists, use it for context
        context = ""
        if os.path.exists(self.index_path):
            try:
                vector_db = FAISS.load_local(
                    self.index_path,
                    self.embeddings,
                    allow_dangerous_deserialization=True
                )
                results = vector_db.similarity_search(user_question, k=3)
                context = "\n".join([doc.page_content for doc in results])
            except Exception:
                context = ""

        # Build the prompt
        regulator_note = f"Focus on {regulator} regulations." if regulator != "All" else ""

        prompt = f"""You are a BFSI Compliance Expert specializing in Indian financial regulations.
{regulator_note}

Context from compliance documents:
{context if context else "No specific documents available. Use your general knowledge."}

User Question: {user_question}

Answer professionally and concisely. 
If context is available, cite it.
If you don't know, say so clearly.
"""

        # Call Ollama Llama3
        try:
            response = requests.post(
                "http://ollama:11434/api/generate",
                json={
                    "model": "llama3",
                    "prompt": prompt,
                    "stream": False
                },
                timeout=120
            )
            data = response.json()
            return data.get("response", "AI did not return a response.")
        except requests.exceptions.Timeout:
            return "The AI is taking too long to respond. Please try again."
        except Exception as e:
            return f"Error connecting to AI: {str(e)}"


# Single instance used across the app
rag_engine = RAGEngine()