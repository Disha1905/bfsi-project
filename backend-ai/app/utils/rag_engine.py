import os
import re
import requests

OLLAMA_URL = os.getenv("OLLAMA_URL", "http://ollama:11434")
INDEX_DIR = "faiss_index"
os.makedirs(INDEX_DIR, exist_ok=True)

REGULATORY_CORPUS = [
    {
        "circular_id": "RBI/2024-25/42 (Master Direction - KYC)",
        "regulator": "RBI",
        "title": "Periodic Updation of KYC and High-Risk Customer Re-verification",
        "effective_date": "2024-06-15",
        "text": "Regulated Entities (REs) shall carry out periodic updation of KYC at least once every two years for high-risk customers, once every eight years for medium-risk customers, and once every ten years for low-risk customers. High-risk accounts flagged for suspicious activity must complete enhanced due diligence (EDD) within 30 days, failing which partial freezing must be initiated."
    },
    {
        "circular_id": "RBI/2024-25/88 (Digital Lending & Mule Accounts)",
        "regulator": "RBI",
        "title": "Real-Time Transaction Monitoring and Mule Account Prevention",
        "effective_date": "2024-11-01",
        "text": "Banks and NBFCs must deploy automated transaction monitoring systems capable of detecting rapid layering, structuring below Rs 50,000, and high-velocity IMPS/UPI mule account inflows. Suspicious Transaction Reports (STRs) must be filed with FIU-IND within 7 working days of arriving at a conclusion."
    },
    {
        "circular_id": "SEBI/HO/ISD/ISD-PoD-2/P/CIR/2024/118",
        "regulator": "SEBI",
        "title": "Structured Digital Database (SDD) for UPSI under PIT Regulations",
        "effective_date": "2024-09-10",
        "text": "Listed companies and intermediaries must maintain a tamper-proof Structured Digital Database (SDD) recording all sharing of Unpublished Price Sensitive Information (UPSI) with timestamps, PAN details, and nature of UPSI. Audit logs must be preserved for at least 8 years and submitted quarterly to stock exchanges."
    },
    {
        "circular_id": "PMLA/FIU-IND/2024/AML-09",
        "regulator": "PMLA",
        "title": "Cash Transaction Reports (CTR) and Cross-Border Wire Thresholds",
        "effective_date": "2024-04-01",
        "text": "Under Section 12 of the Prevention of Money Laundering Act (PMLA), reporting entities must file Cash Transaction Reports (CTRs) for all cash transactions exceeding Rs 10 lakh or integral connected transactions within a month by the 15th of the succeeding month. Cross-border wire transfers exceeding Rs 5 lakh require originator and beneficiary verification."
    },
    {
        "circular_id": "IRDAI/REG/2024/19 (Cyber & Data Governance)",
        "regulator": "IRDAI",
        "title": "Information Security and Policyholder Data Protection",
        "effective_date": "2024-08-20",
        "text": "Insurers must encrypt all policyholder Personally Identifiable Information (PII) at rest and in transit, conduct bi-annual Vulnerability Assessment and Penetration Testing (VAPT), and report any cyber incident to IRDAI and CERT-In within 6 hours of detection."
    },
    {
        "circular_id": "RBI/2024-25/12 (Basel III Capital Adequacy)",
        "regulator": "RBI",
        "title": "Minimum Capital Ratios and Capital Conservation Buffer",
        "effective_date": "2024-04-01",
        "text": "Scheduled Commercial Banks in India must maintain a minimum Common Equity Tier 1 (CET1) ratio of 5.5% of Risk Weighted Assets (RWAs), plus a Capital Conservation Buffer (CCB) of 2.5%, bringing effective CET1 to 8.0% and Total Capital Ratio (CRAR) to 11.5%."
    }
]

INTERNAL_SOPS = [
    {
        "sop_id": "SOP-KYC-01",
        "department": "Customer Onboarding & Compliance",
        "title": "Internal KYC Refresh & Customer Onboarding Policy v2.0",
        "text": "Our organization performs KYC verification during onboarding using Aadhaar e-KYC and PAN validation. Standard KYC refresh is scheduled every 5 years for all retail customers. Currently, no automated 30-day partial-freeze workflow exists for high-risk EDD escalations."
    },
    {
        "sop_id": "SOP-AML-04",
        "department": "Financial Crime & Risk Operations",
        "title": "AML Transaction Surveillance & FIU Reporting SOP v1.4",
        "text": "Monthly batch scripts check cash deposits exceeding Rs 10 lakh for CTR generation by the 12th of each month. Real-time velocity rules for sub-Rs 50,000 UPI/IMPS mule accounts are currently manual and reviewed weekly."
    },
    {
        "sop_id": "SOP-SEC-02",
        "department": "InfoSec & IT Governance",
        "title": "Data Encryption & Incident Escalation Standard v3.1",
        "text": "All PostgreSQL and MongoDB databases enforce AES-256 encryption at rest and TLS 1.3 in transit. Annual VAPT audits are conducted every December. Cyber incident reporting SLA is currently set to 24 hours internally."
    }
]


class RAGEngine:
    def __init__(self):
        self.ollama_url = OLLAMA_URL
        self.model = os.getenv("OLLAMA_MODEL", "llama3")
        self.embedder = None
        self.reg_index = None
        self.sop_index = None
        self._init_indices()

    def _get_embedder(self):
        if self.embedder is None:
            from sentence_transformers import SentenceTransformer
            self.embedder = SentenceTransformer("all-MiniLM-L6-v2")
        return self.embedder

    def _init_indices(self):
        try:
            import faiss
            embedder = self._get_embedder()
            reg_texts = [f"{d['circular_id']} | {d['regulator']} | {d['title']}: {d['text']}" for d in REGULATORY_CORPUS]
            reg_emb = embedder.encode(reg_texts, normalize_embeddings=True).astype("float32")
            self.reg_index = faiss.IndexFlatIP(reg_emb.shape[1])
            self.reg_index.add(reg_emb)

            sop_texts = [f"{s['sop_id']} | {s['department']} | {s['title']}: {s['text']}" for s in INTERNAL_SOPS]
            sop_emb = embedder.encode(sop_texts, normalize_embeddings=True).astype("float32")
            self.sop_index = faiss.IndexFlatIP(sop_emb.shape[1])
            self.sop_index.add(sop_emb)
        except Exception as e:
            print(f"[RAGEngine] Index init fallback mode: {e}")

    def hybrid_retrieve(self, query: str, top_k: int = 3) -> list:
        query_lower = query.lower()
        scored_docs = []

        if self.reg_index is not None:
            embedder = self._get_embedder()
            q_vec = embedder.encode([query], normalize_embeddings=True).astype("float32")
            scores, indices = self.reg_index.search(q_vec, len(REGULATORY_CORPUS))
            for score, idx in zip(scores[0], indices[0]):
                doc = REGULATORY_CORPUS[int(idx)].copy()
                boost = 0.0
                if doc["regulator"].lower() in query_lower:
                    boost += 0.12
                if any(tok in doc["circular_id"].lower() for tok in re.findall(r"[a-z0-9/-]{4,}", query_lower)):
                    boost += 0.18
                doc["relevance_score"] = round(min(float(score) + boost, 0.99), 3)
                scored_docs.append(doc)
        else:
            for doc in REGULATORY_CORPUS:
                overlap = sum(1 for w in query_lower.split() if len(w) > 3 and w in doc["text"].lower())
                d = doc.copy()
                d["relevance_score"] = round(min(0.45 + overlap * 0.1, 0.95), 3)
                scored_docs.append(d)

        scored_docs.sort(key=lambda x: x["relevance_score"], reverse=True)
        return scored_docs[:top_k]

    def _call_ollama(self, prompt: str, max_tokens: int = 512) -> str:
        try:
            res = requests.post(
                f"{self.ollama_url}/api/generate",
                json={
                    "model": self.model,
                    "prompt": prompt,
                    "stream": False,
                    "options": {"temperature": 0.2, "num_predict": max_tokens}
                },
                timeout=60
            )
            if res.status_code == 200:
                return res.json().get("response", "").strip()
        except Exception:
            pass
        return ""

    def query(self, question: str, regulator_filter: str = None) -> dict:
        retrieved = self.hybrid_retrieve(question, top_k=3)
        if regulator_filter and regulator_filter.upper() != "ALL":
            filtered = [d for d in retrieved if d["regulator"].upper() == regulator_filter.upper()]
            if filtered:
                retrieved = filtered

        if not retrieved or retrieved[0]["relevance_score"] < 0.30:
            return {
                "answer": "Insufficient verified regulatory context found in the indexed circulars to answer this query safely without hallucination.",
                "citations": [],
                "grounded": False,
                "model": self.model
            }

        context_block = "\n\n".join(
            [f"[{d['circular_id']} - {d['title']}]: {d['text']}" for d in retrieved]
        )

        prompt = f"""You are a BFSI Regulatory Compliance Officer in India. Answer ONLY using the verified regulatory context below. Cite the exact Circular IDs in brackets.

Verified Regulatory Context:
{context_block}

Question: {question}

Grounded Compliance Answer:"""

        llm_answer = self._call_ollama(prompt)
        if not llm_answer:
            top = retrieved[0]
            llm_answer = (
                f"Based on **{top['circular_id']}** ({top['title']}), {top['text']} "
                f"(Related reference: {retrieved[1]['circular_id'] if len(retrieved) > 1 else 'N/A'})."
            )

        return {
            "answer": llm_answer,
            "citations": [
                {
                    "circular_id": d["circular_id"],
                    "regulator": d["regulator"],
                    "title": d["title"],
                    "snippet": d["text"][:180] + "...",
                    "confidence": d["relevance_score"]
                }
                for d in retrieved
            ],
            "grounded": True,
            "model": self.model
        }


    def ingest_pdf_bytes(self, pdf_bytes: bytes, circular_id: str, regulator: str = "RBI", title: str = "Uploaded Circular") -> dict:
        import io
        pages_indexed = 0
        tables_extracted = 0
        try:
            import pdfplumber
            with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
                for page_num, page in enumerate(pdf.pages, start=1):
                    text = (page.extract_text() or "").strip()
                    tables = page.extract_tables() or []
                    table_lines = []
                    for tbl in tables:
                        tables_extracted += 1
                        for row in tbl:
                            cleaned_row = [c.strip().replace("\n", " ") for c in row if c]
                            if cleaned_row:
                                table_lines.append(" | ".join(cleaned_row))
                    combined = text + ("\nTable Data: " + " ; ".join(table_lines) if table_lines else "")
                    if len(combined) > 25:
                        REGULATORY_CORPUS.append({
                            "circular_id": f"{circular_id} (Page {page_num})",
                            "regulator": regulator,
                            "title": f"{title} - Page {page_num}",
                            "effective_date": "2026-12-01",
                            "text": combined[:1500]
                        })
                        pages_indexed += 1
            if pages_indexed > 0:
                self._init_indices()
        except Exception as e:
            return {"status": "error", "detail": str(e), "pages_indexed": 0}
        return {
            "status": "indexed",
            "circular_id": circular_id,
            "pages_indexed": pages_indexed,
            "tables_extracted": tables_extracted
        }

    def analyze_regulatory_gap(self, circular_text: str) -> dict:
        sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", circular_text.strip()) if len(s.strip()) > 15]
        mandatory_keywords = ("shall", "must", "required to", "within", "mandatory", "penalty", "file", "encrypt", "report")
        obligations = [s for s in sentences if any(k in s.lower() for k in mandatory_keywords)]
        if not obligations:
            obligations = sentences[:3]

        gap_items = []
        generated_tasks = []

        for idx, ob in enumerate(obligations[:4]):
            best_sop = INTERNAL_SOPS[0]
            best_score = 0.45

            if self.sop_index is not None:
                embedder = self._get_embedder()
                vec = embedder.encode([ob], normalize_embeddings=True).astype("float32")
                scores, indices = self.sop_index.search(vec, 1)
                best_sop = INTERNAL_SOPS[int(indices[0][0])]
                best_score = float(scores[0][0])

            ob_lower = ob.lower()
            sop_lower = best_sop["text"].lower()
            has_conflict = (
                ("30 days" in ob_lower and "5 years" in sop_lower)
                or ("two years" in ob_lower and "5 years" in sop_lower)
                or ("6 hours" in ob_lower and "24 hours" in sop_lower)
                or ("real-time" in ob_lower and "weekly" in sop_lower)
                or ("7 working days" in ob_lower and "weekly" in sop_lower)
                or ("bi-annual" in ob_lower and "annual" in sop_lower)
            )

            if has_conflict or best_score < 0.48:
                status = "GAP DETECTED"
                severity = "High"
                gap_reason = f"Internal {best_sop['sop_id']} ({best_sop['title']}) does not satisfy this stricter directive."
            elif best_score < 0.65:
                status = "PARTIALLY COVERED"
                severity = "Medium"
                gap_reason = f"Covered broadly under {best_sop['sop_id']}, but requires explicit SLA/threshold update."
            else:
                status = "COVERED"
                severity = "Low"
                gap_reason = f"Aligned with {best_sop['sop_id']} ({best_sop['department']})."

            deadline_match = re.search(r"within\s+(\d+\s+(?:days|working days|hours|months))", ob_lower)
            deadline_str = deadline_match.group(1) if deadline_match else "15 days"

            item = {
                "clause_id": f"OBL-{idx+1}",
                "obligation_text": ob,
                "matched_sop_id": best_sop["sop_id"],
                "matched_sop_title": best_sop["title"],
                "department": best_sop["department"],
                "similarity_score": round(best_score, 3),
                "compliance_status": status,
                "severity": severity,
                "gap_explanation": gap_reason,
                "target_sla": deadline_str
            }
            gap_items.append(item)

            if status in ("GAP DETECTED", "PARTIALLY COVERED"):
                generated_tasks.append({
                    "title": f"[{best_sop['sop_id']}] Remediate: {ob[:75]}...",
                    "description": f"Auto-generated by Regulatory Gap Agent. {gap_reason} Target SLA: {deadline_str}.",
                    "priority": "High" if status == "GAP DETECTED" else "Medium",
                    "category": "Regulatory Remediation",
                    "assigned_to": best_sop["department"]
                })

        gap_count = sum(1 for g in gap_items if g["compliance_status"] == "GAP DETECTED")
        partial_count = sum(1 for g in gap_items if g["compliance_status"] == "PARTIALLY COVERED")

        return {
            "summary": {
                "total_obligations": len(gap_items),
                "gaps_detected": gap_count,
                "partially_covered": partial_count,
                "fully_covered": len(gap_items) - gap_count - partial_count,
                "overall_readiness": "Action Required" if gap_count > 0 else "Compliant"
            },
            "analysis": gap_items,
            "recommended_tasks": generated_tasks
        }
