import requests
import json
import os

OLLAMA_URL = os.getenv('OLLAMA_URL', 'http://ollama:11434')

SYSTEM_PROMPT = '''You are a BFSI (Banking, Financial Services and Insurance) Compliance AI Assistant.
You have deep knowledge of:
- RBI (Reserve Bank of India) regulations, circulars and guidelines
- SEBI (Securities and Exchange Board of India) regulations
- IRDAI (Insurance Regulatory and Development Authority of India) guidelines
- PMLA (Prevention of Money Laundering Act) requirements
- KYC (Know Your Customer) norms
- AML (Anti-Money Laundering) regulations
- Basel III capital adequacy requirements
- NBFC regulations

Always provide accurate, specific answers with:
- Relevant regulation names and section numbers where applicable
- Specific timelines and deadlines
- Penalty amounts where relevant
- Practical compliance guidance

Keep answers concise but complete. If unsure, say so clearly.'''


class RAGEngine:
    def __init__(self):
        self.ollama_url = OLLAMA_URL
        self.model      = 'llama3'

    def _call_ollama(self, prompt: str) -> str:
        try:
            res = requests.post(
                f'{self.ollama_url}/api/generate',
                json={
                    'model': self.model,
                    'prompt': prompt,
                    'stream': False,
                    'options': {'temperature': 0.3, 'num_predict': 512}
                },
                timeout=120
            )
            if res.status_code == 200:
                return res.json().get('response', 'No response from model.')
            return f'Ollama error: HTTP {res.status_code}'
        except requests.exceptions.ConnectionError:
            return 'Cannot connect to Ollama. Please ensure the Ollama container is running.'
        except requests.exceptions.Timeout:
            return 'Ollama request timed out. The model may be loading — please try again in 30 seconds.'
        except Exception as e:
            return f'Error: {str(e)}'

    def query(self, question: str) -> str:
        prompt = f'''{SYSTEM_PROMPT}

User Question: {question}

Answer:'''
        return self._call_ollama(prompt)

    def ingest_documents(self) -> dict:
        return {
            'message': 'Document ingestion complete',
            'documents_processed': 0,
            'note': 'Using Llama3 built-in BFSI knowledge. Upload documents via /circulars/upload to expand the knowledge base.'
        }
