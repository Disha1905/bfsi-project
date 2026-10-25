# BFSI Compliance Intelligence Platform

A full-stack AI-powered compliance platform for Banking, Financial Services and Insurance sector.

![CI/CD](https://github.com/Disha1905/bfsi-project/actions/workflows/ci.yml/badge.svg)
![Python](https://img.shields.io/badge/Python-3.11-blue)
![React](https://img.shields.io/badge/React-18-61dafb)
![FastAPI](https://img.shields.io/badge/FastAPI-0.109-green)
![Docker](https://img.shields.io/badge/Docker-Containerised-blue)

---

## What This Platform Does

Helps compliance officers in BFSI organisations monitor regulations,
detect financial anomalies, score entity risk, and query regulatory
documents using AI - all from a single web interface.

---

## Key Features

- AI RAG Chat - Ask questions about RBI, SEBI, IRDAI, PMLA using Llama3
- Anomaly Detection - IsolationForest ML model flags suspicious transactions
- Risk Scoring - XGBoost scores entities as HIGH / MEDIUM / LOW risk
- NLP Engine - Sentiment analysis, Named Entity Recognition, clause classification
- Impact Analyzer - Paste any circular and see AI analysis instantly
- Circular Library - Browse RBI, SEBI, IRDAI regulatory circulars
- Task Manager - Track compliance tasks with deadlines and priorities
- Compliance Calendar - View upcoming regulatory deadlines
- Audit Trail - Full log of all user actions and system events
- Reports - Generate and download compliance reports as CSV
- Admin Panel - Manage users, monitor service health, configure settings

---

## Technology Stack

### Frontend
- React 18 with Vite
- React Router v6
- Axios for API calls
- Inline styles for consistent UI

### Backend (Python)
- FastAPI with Uvicorn
- JWT authentication
- scikit-learn IsolationForest (anomaly detection)
- XGBoost (risk scoring)
- HuggingFace Transformers (NLP)
- FAISS (vector search)
- Ollama + Llama3 (LLM for Q&A)

### Backend (Node.js)
- Express.js notification service
- MongoDB integration
- Redis pub/sub

### Databases
- PostgreSQL (users, tasks, transactions)
- MongoDB (circulars, reports, audit logs)
- Redis (caching, sessions)

### Infrastructure
- Docker + Docker Compose (7 containers)
- Kubernetes manifests
- GitHub Actions CI/CD pipeline

---

## Project Structure

bfsi-project/
  frontend/               React 18 + Vite
    src/
      pages/              13 page components
      context/            AuthContext (JWT storage)
      utils/              api.js shared helper
      components/         Sidebar, ProtectedRoute
  backend-ai/             FastAPI Python backend
    app/
      routers/            12 API routers
      utils/              auth, rag_engine, nlp_engine, ml
      core/               security, config
  backend-node/           Node.js notification service
  k8s/                    Kubernetes manifests
  .github/workflows/      GitHub Actions CI/CD
  docker-compose.yml      All 7 services
  .env                    Environment variables

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/v1/auth/login | Login with email and password |
| POST | /api/v1/auth/register | Register new user |
| GET | /api/v1/dashboard/summary | Dashboard stats |
| GET | /api/v1/transactions/scored | Transactions with anomaly scores |
| GET | /api/v1/risk/dashboard | Risk scoring summary |
| GET | /api/v1/tasks/ | All compliance tasks |
| GET | /api/v1/circulars | Regulatory circulars |
| POST | /api/v1/nlp/sentiment | Sentiment analysis |
| POST | /api/v1/nlp/ner | Named entity recognition |
| POST | /api/v1/nlp/classify | Clause classification |
| POST | /api/v1/ai/chat | RAG Q&A with Llama3 |
| POST | /api/v1/ml/train/anomaly | Train anomaly detection model |
| POST | /api/v1/ml/train/risk | Train risk scoring model |
| GET | /api/v1/audit/logs | Audit trail logs |

---

## Quick Start

### 1. Clone the repository
git clone https://github.com/Disha1905/bfsi-project.git
cd bfsi-project

### 2. Start all Docker services
docker compose up -d

### 3. Start React development server
cd frontend
npm install
npm run dev

### 4. Open in browser
http://localhost:3001

### 5. Login with test credentials
Email:    disha2@test.com
Password: Test@1234

### 6. Train ML models after first start
POST http://localhost:8000/api/v1/ml/train/anomaly
POST http://localhost:8000/api/v1/ml/train/risk

---

## Services and Ports

| Service | Port | Description |
|---------|------|-------------|
| React Dev Server | 3001 | Frontend UI |
| FastAPI Backend | 8000 | Python AI/ML API |
| Node.js Service | 4000 | Notification service |
| PostgreSQL | 5432 | Relational database |
| MongoDB | 27017 | Document database |
| Redis | 6379 | Cache and sessions |
| Ollama | 11434 | Local LLM Llama3 |

---

## Regulatory Coverage

- RBI - Reserve Bank of India (KYC, Basel III, Liquidity)
- SEBI - Securities and Exchange Board of India (Insider Trading, Disclosures)
- IRDAI - Insurance Regulatory and Development Authority
- PMLA - Prevention of Money Laundering Act (AML)

---

## Author

Disha Sharma
GitHub: https://github.com/Disha1905

---

## License

MIT License
