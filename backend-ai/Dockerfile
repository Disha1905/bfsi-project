FROM python:3.11-slim

WORKDIR /app

RUN apt-get update && apt-get install -y gcc g++ curl

COPY requirements.txt .

RUN pip install --no-cache-dir torch==2.2.1 --index-url https://download.pytorch.org/whl/cpu

RUN pip install --no-cache-dir -r requirements.txt

COPY . .

RUN mkdir -p faiss_index ml_models

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]