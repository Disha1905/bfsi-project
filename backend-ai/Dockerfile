FROM python:3.11-slim

WORKDIR /app

RUN apt-get update && apt-get install -y gcc g++ curl

COPY requirements.txt .

# Install CPU-only torch FIRST (tiny ~200MB instead of 2GB GPU version)
RUN pip install --no-cache-dir torch==2.2.1 --index-url https://download.pytorch.org/whl/cpu

# Install everything else
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

RUN mkdir -p faiss_index ml_models

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]