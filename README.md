# RegSense AI - Autonomous BFSI Compliance & Risk Intelligence Platform

An end-to-end **Agentic RegTech & Financial Risk Intelligence** platform built for Indian Banking, Financial Services, and Insurance (**RBI, SEBI, IRDAI, PMLA**) institutions. RegSense AI combines autonomous regulatory horizon scanning, citation-grounded Retrieval-Augmented Generation (RAG), automated SOP gap remediation, and explainable ML risk modeling in a containerized microservice architecture.

---

## Key Capabilities

* **Autonomous Regulatory Horizon Scanner:** Background `asyncio` ingestion worker polling official **RBI / SEBI RSS feeds**, sanitizing HTML payloads, deduplicating circulars in **MongoDB**, and broadcasting real-time alerts via **Redis Pub/Sub**.
* **Citation-Grounded Regulatory RAG:** Hybrid semantic retrieval (**`all-MiniLM-L6-v2` + FAISS**) paired with **Llama 3** to answer regulatory queries with verifiable circular citations (`RBI`, `SEBI`, `IRDAI`, `PMLA`) and zero ungrounded hallucinations.
* **Agentic SOP Gap Analyzer:** Maps incoming regulatory directives against internal Standard Operating Procedures, identifies compliance gaps, auto-generates prioritized remediation tasks in **PostgreSQL**, and triggers high-severity Redis compliance alerts.
* **Explainable Risk Intelligence & Counterfactual What-If Simulator:** Dual ML pipeline featuring **5-feature IsolationForest** for AML transaction anomaly detection and **6-feature XGBoost** for entity risk scoring with **SHAP feature attribution drivers** and an interactive remediation simulator.
* **Live RAGAS-Style Governance & Telemetry:** Built-in evaluation benchmark measuring **Faithfulness**, **Citation Precision**, **Context Recall**, **Hallucination Rate**, and **P95 Latency**, alongside real-time database/cache health probes.

---

## System Architecture

```mermaid
flowchart LR
    subgraph Client["Frontend (React 18)"]
        UI["Command Center & Dashboards\nCirculars | Gap Agent | Risk Simulator | RAGAS Eval"]
    end
    subgraph Gateway["Microservices"]
        API["FastAPI AI Engine\n(Python 3.11 + Uvicorn)"]
        NODE["Node.js Gateway\n(Alert Stream)"]
    end
    subgraph Intelligence["AI & ML Pipeline"]
        SCAN["Async Horizon Scanner\n(RBI / SEBI RSS)"]
        RAG["FAISS Vector Index\n+ Llama 3 LLM"]
        ML["IsolationForest (AML)\n+ XGBoost SHAP Risk"]
    end
    subgraph Storage["Data & Event Layer"]
        PG[("PostgreSQL 15\nUsers, Tasks, Txns")]
        MDB[("MongoDB\nCirculars & Audit Logs")]
        RED[("Redis\nPub/Sub Alerts & JWT")]
    end
    UI <-->|REST / JWT| API
    UI <-->|Alerts| NODE
    SCAN -->|Deduplicate & Store| MDB
    SCAN -->|Publish Alert| RED
    RED <-->|compliance_alerts| NODE
    API <--> RAG
    API <--> ML
    API <--> PG
    API <--> MDB
    API <--> RED
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Axios, Custom Dark-Mode Executive UI |
| **Backend & Services** | FastAPI (Python 3.11), Node.js (Express), Uvicorn, AsyncIO |
| **AI / LLM / RAG** | Ollama (Llama 3), `sentence-transformers` (`all-MiniLM-L6-v2`), FAISS, RAGAS-style Eval Suite |
| **Machine Learning** | XGBoost Classifier, Scikit-Learn IsolationForest, SHAP Feature Attribution |
| **Databases & Caching** | PostgreSQL 15 (`SQLAlchemy` / `asyncpg`), MongoDB (`Motor`), Redis (Pub/Sub & Token Blacklist) |
| **DevOps & Deployment** | Docker, Docker Compose, Kubernetes Manifests (`k8s/`) |

---

## Quick Start (Docker Compose)

### 1. Clone & Launch All Services
```bash
git clone https://github.com/Disha1905/bfsi-project.git
cd bfsi-project
docker compose up -d --build
```

### 2. Access the Platform
* **Frontend Application:** `http://localhost:3000`
* **FastAPI Interactive Docs (Swagger):** `http://localhost:8000/docs`
* **Demo Credentials:** `disha2@test.com` / `Test@1234`

---

## Feature Walkthrough & Screenshots

| Module | Description | Preview |
| :--- | :--- | :--- |
| **Circular Library & Live RSS** | Real-time RBI/SEBI circular ingestion with HTML sanitization and Redis alert triggers | `docs/screenshots/circular-library.png` |
| **SOP Gap Agent & RAG Q&A** | Clause-level gap detection with automated PostgreSQL remediation tasks and citations | `docs/screenshots/sop-gap-agent.png` |
| **SHAP Risk & What-If Simulator** | Entity risk drivers with live control toggles (`-0.22` STR backlog, `-0.14` 6-hr SLA) | `docs/screenshots/risk-simulator.png` |
| **RAGAS Benchmark & Governance** | Live faithfulness, citation precision, hallucination rate, and P95 latency evaluation | `docs/screenshots/ragas-benchmark.png` |

---

## Repository Structure

```text
bfsi-project/
|-- backend-ai/             # FastAPI AI engine, RAG pipeline, ML models, horizon scanner
|   `-- app/
|       |-- routers/        # Auth, AI/Gap Agent, Circulars, Risk Dashboard, ML, NLP
|       |-- models/         # PostgreSQL & MongoDB schemas
|       `-- utils/          # FAISS RAGEngine, JWT security, RBAC helpers
|-- backend-node/           # Node.js real-time compliance notification service
|-- frontend/               # React 18 dark-mode compliance intelligence dashboard
|-- k8s/                    # Kubernetes deployment & service manifests
|-- docs/screenshots/       # Product UI screenshots & demo assets
`-- docker-compose.yml      # Multi-container orchestration
```
