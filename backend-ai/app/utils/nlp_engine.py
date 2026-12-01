import re
from typing import List, Dict, Any

# ── Sentiment keyword lists (plain ASCII only) ────────────────────────────────
POSITIVE_WORDS = [
    'comply', 'compliance', 'approved', 'granted', 'permitted', 'allowed',
    'authorised', 'authorized', 'valid', 'eligible', 'qualified', 'benefit',
    'facilitate', 'enable', 'support', 'promote', 'encourage', 'reward'
]

NEGATIVE_WORDS = [
    'penalty', 'penalties', 'violation', 'breach', 'non-compliance',
    'prohibited', 'banned', 'illegal', 'offence', 'offense', 'revoke',
    'suspend', 'cancel', 'reject', 'refuse', 'deny', 'fail', 'failure',
    'sanction', 'fine', 'prosecute', 'liable', 'default', 'risk', 'restrict'
]

RISK_WORDS = [
    'must', 'shall', 'mandatory', 'required', 'obligation', 'impose',
    'enforce', 'strict', 'immediate', 'urgent', 'deadline', 'within'
]

# ── NER patterns (all hyphens are plain ASCII) ────────────────────────────────
REGULATOR_NAMES = [
    'RBI', 'SEBI', 'IRDAI', 'PFRDA', 'NABARD', 'NHB', 'SIDBI',
    'MCA', 'FEMA', 'PMLA', 'CCI', 'SAT', 'NCLT', 'NCLAT'
]

CIRCULAR_PATTERN   = re.compile(r'\b[A-Z]{2,10}[./][A-Z0-9./]{3,40}\b')
DATE_PATTERN       = re.compile(
    r'\b(\d{1,2}[stndrdth]*\s+(?:January|February|March|April|May|June|'
    r'July|August|September|October|November|December)\s+\d{4}|'
    r'\d{4}-\d{2}-\d{2}|'
    r'(?:January|February|March|April|May|June|'
    r'July|August|September|October|November|December)\s+\d{4}|'
    r'Q[1-4]\s*FY\s*\d{2,4}|'
    r'FY\s*\d{4}-\d{2,4})\b'
)
MONEY_PATTERN      = re.compile(
    r'\b(?:Rs\.?|INR|USD|\$)\s*[\d,]+(?:\.\d+)?(?:\s*(?:crore|lakh|million|billion|thousand))?\b',
    re.IGNORECASE
)
SECTION_PATTERN    = re.compile(
    r'\b(?:Section|Clause|Article|Rule|Regulation|Schedule|Paragraph)\s+\d+[A-Za-z]?\b',
    re.IGNORECASE
)
ACT_PATTERN        = re.compile(
    r'\b(?:[A-Z][a-z]+\s+){1,4}(?:Act|Rules|Regulations|Guidelines|Directions|Circular|Code)\b'
)

# ── Clause classification keywords ────────────────────────────────────────────
CLAUSE_CATEGORIES = {
    'Penalty and Enforcement': [
        'penalty', 'penalties', 'fine', 'sanction', 'prosecute',
        'enforcement', 'liable', 'liability', 'offence', 'violation', 'breach'
    ],
    'Compliance Obligation': [
        'must', 'shall', 'mandatory', 'obligatory', 'required', 'obligation',
        'comply', 'adherence', 'comply with', 'in compliance'
    ],
    'Indemnity and Liability': [
        'indemnify', 'indemnity', 'indemnification', 'hold harmless',
        'liable', 'liability', 'damages', 'loss', 'compensate', 'compensation'
    ],
    'Reporting and Disclosure': [
        'report', 'reporting', 'submit', 'submission', 'disclose', 'disclosure',
        'quarterly', 'annual', 'monthly', 'file', 'filing', 'furnish', 'notify'
    ],
    'KYC and AML': [
        'kyc', 'know your customer', 'aml', 'anti-money laundering',
        'due diligence', 'customer identification', 'beneficial owner',
        'suspicious transaction', 'str', 'ctr'
    ],
    'Data Privacy': [
        'data', 'privacy', 'personal information', 'gdpr', 'pdpa',
        'data protection', 'consent', 'sensitive', 'confidential', 'encrypt'
    ],
    'Capital and Liquidity': [
        'capital', 'liquidity', 'adequacy', 'ratio', 'tier', 'buffer',
        'reserve', 'crar', 'lcr', 'nsfr', 'basel', 'solvency'
    ],
    'Audit and Inspection': [
        'audit', 'inspection', 'review', 'examination', 'assess',
        'auditor', 'internal audit', 'external audit', 'findings', 'rectify'
    ]
}


# ── Public API ────────────────────────────────────────────────────────────────

def analyze_sentiment(text: str) -> Dict[str, Any]:
    words = re.findall(r'\b\w+\b', text.lower())
    pos = sum(1 for w in words if w in POSITIVE_WORDS)
    neg = sum(1 for w in words if w in NEGATIVE_WORDS)
    risk = sum(1 for w in words if w in RISK_WORDS)

    total = pos + neg + 1
    if neg > pos:
        label = 'NEGATIVE'
        score = round(min(0.95, 0.5 + neg / total * 0.6), 2)
    elif pos > neg:
        label = 'POSITIVE'
        score = round(min(0.95, 0.5 + pos / total * 0.6), 2)
    else:
        label = 'NEUTRAL'
        score = 0.5

    if risk >= 3 or neg >= 3:
        risk_tone = 'High Risk'
    elif risk >= 1 or neg >= 1:
        risk_tone = 'Medium Risk'
    else:
        risk_tone = 'Low Risk'

    interp_map = {
        'NEGATIVE': 'This text contains restrictive or punitive language. Indicates high compliance burden.',
        'POSITIVE': 'This text contains permissive or enabling language. Indicates regulatory approval or facilitation.',
        'NEUTRAL':  'This text is balanced or procedural in tone.'
    }

    return {
        'label': label,
        'score': score,
        'risk_tone': risk_tone,
        'positive_signals': int(pos),
        'negative_signals': int(neg),
        'risk_signals': int(risk),
        'interpretation': interp_map[label]
    }


def extract_entities(text: str) -> Dict[str, Any]:
    entities: List[Dict[str, str]] = []
    seen: set = set()

    def add(txt: str, lbl: str):
        key = (txt.strip(), lbl)
        if key not in seen:
            seen.add(key)
            entities.append({'text': txt.strip(), 'label': lbl})

    for reg in REGULATOR_NAMES:
        if re.search(r'\b' + re.escape(reg) + r'\b', text):
            add(reg, 'ORG')

    for m in CIRCULAR_PATTERN.finditer(text):
        add(m.group(), 'CIRCULAR_REF')

    for m in DATE_PATTERN.finditer(text):
        add(m.group(), 'DATE')

    for m in MONEY_PATTERN.finditer(text):
        add(m.group(), 'MONEY')

    for m in SECTION_PATTERN.finditer(text):
        add(m.group(), 'LEGAL_REF')

    for m in ACT_PATTERN.finditer(text):
        val = m.group().strip()
        if len(val) > 5:
            add(val, 'ACT')

    orgs   = [e['text'] for e in entities if e['label'] == 'ORG']
    dates  = [e['text'] for e in entities if e['label'] == 'DATE']
    refs   = [e['text'] for e in entities if e['label'] in ('CIRCULAR_REF', 'LEGAL_REF', 'ACT')]
    parts  = []
    if orgs:
        parts.append('Regulators/Orgs: ' + ', '.join(orgs))
    if dates:
        parts.append('Dates: ' + ', '.join(dates))
    if refs:
        parts.append('References: ' + ', '.join(refs))
    summary = '. '.join(parts) if parts else 'No named entities detected.'

    return {
        'entities': entities,
        'total_found': int(len(entities)),
        'summary': summary
    }


def classify_clause(text: str) -> Dict[str, Any]:
    text_lower = text.lower()
    scores: Dict[str, float] = {}

    for category, keywords in CLAUSE_CATEGORIES.items():
        hits = sum(1 for kw in keywords if kw in text_lower)
        scores[category] = round(min(0.99, hits * 0.18 + (0.05 if hits > 0 else 0.0)), 2)

    best = max(scores, key=lambda k: scores[k])
    if scores[best] == 0.0:
        best = 'Compliance Obligation'
        scores[best] = 0.1

    return {
        'clause_type': best,
        'confidence': float(scores[best]),
        'all_scores': scores
    }
