# BFSI Compliance Intelligence Platform

An enterprise-grade Agentic RegTech & AML Risk Intelligence Platform built for Indian Banking, Financial Services, and Insurance (BFSI) organizations to monitor RBI, SEBI, IRDAI, and PMLA circulars, map regulatory changes against internal SOPs, detect anomalous transactions, and explain entity risk scores.

## System Architecture
- Frontend: React 18 + Vite (:3000)
- AI & ML Backend: FastAPI (:8000) — Hybrid FAISS + Circular-ID RAG (Llama3), Autonomous SOP Gap-Mapping Agent, IsolationForest (AML), XGBoost (Risk)
- Event & Alert Service: Node.js + Express (:4000) subscribed to Redis Pub/Sub (compliance_alerts)
- Databases: PostgreSQL 15 (Tasks & Transactions), MongoDB 7 (Circulars & Audit Logs), Redis 7 (Cache & Pub/Sub)
- Orchestration: Docker Compose (7 containers), Kubernetes (k8s/), GitHub Actions CI/CD

## Key Features
1. Autonomous Regulatory-to-SOP Gap-Mapping Agent (/api/v1/ai/gap-analysis): Extracts mandatory obligations from RBI/SEBI/IRDAI circulars, diffs them against internal SOPs via FAISS, auto-creates prioritized tasks in PostgreSQL, and triggers live Redis alerts.
2. Grounded Regulatory RAG Chat (/api/v1/ai/chat): Combines all-MiniLM-L6-v2 FAISS retrieval with circular-ID keyword boosting and returns verifiable citations.
3. Explainable AML & Risk Scoring (/api/v1/ml/*): 5-feature IsolationForest anomaly detector and 6-feature XGBoost entity risk scorer with feature-level attribution drivers.

## Quick Start
1. Clone: git clone https://github.com/Disha1905/bfsi-project.git && cd bfsi-project
2. Start all services: docker compose up -d --build
3. Open UI: http://localhost:3000 (Register a new user at /register)
4. API Docs: http://localhost:8000/docs | Alerts Feed: http://localhost:4000/notifications
