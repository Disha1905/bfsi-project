import re
from datetime import datetime

# --- SENTIMENT ANALYSIS -------------------------------------------------------
POSITIVE_WORDS = ['comply', 'compliance', 'approved', 'granted', 'authorized',
                  'exempted', 'benefit', 'eligible', 'valid', 'permit', 'allow',
                  'facilitate', 'support', 'enhance', 'improve', 'protect']

NEGATIVE_WORDS = ['penalty', 'penalize', 'violation', 'breach', 'suspend',
                  'cancel', 'revoke', 'freeze', 'failure', 'non-compliance',
                  'illegal', 'prohibited', 'restrict', 'ban', 'forfeit',
                  'liable', 'offence', 'default', 'reject', 'terminate']

RISK_WORDS = ['mandate', 'must', 'shall', 'required', 'obligation', 'strict',
              'immediately', 'urgent', 'deadline', 'enforce']

def analyze_sentiment(text: str) -> dict:
    text_lower = text.lower()
    words = re.findall(r'\b\w+\b', text_lower)
    pos = sum(1 for w in words if w in POSITIVE_WORDS)
    neg = sum(1 for w in words if w in NEGATIVE_WORDS)
    risk = sum(1 for w in words if w in RISK_WORDS)

    total = pos + neg + 1
    if neg > pos:
        label = 'NEGATIVE'
        score = round(neg / total, 2)
    elif pos > neg:
        label = 'POSITIVE'
        score = round(pos / total, 2)
    else:
        label = 'NEUTRAL'
        score = 0.5

    risk_tone = 'High Risk' if risk >= 3 else 'Medium Risk' if risk >= 1 else 'Low Risk'

    interpretations = {
        'NEGATIVE': 'This text contains restrictive or penalty-related language. Immediate compliance action may be required.',
        'POSITIVE': 'This text contains permissive or enabling language. Indicates regulatory approval or facilitation.',
        'NEUTRAL': 'This text is neutral in tone. Review for specific obligations or requirements.'
    }

    return {
        'label': label,
        'score': float(score),
        'risk_tone': risk_tone,
        'positive_signals': int(pos),
        'negative_signals': int(neg),
        'risk_signals': int(risk),
        'interpretation': interpretations[label]
    }


# --- NAMED ENTITY RECOGNITION -------------------------------------------------
REGULATORS = ['Reserve Bank of India', 'RBI', 'SEBI', 'IRDAI', 'PMLA',
              'Ministry of Finance', 'NABARD', 'NHB', 'PFRDA', 'FEMA']

LAWS = ['PMLA', 'FEMA', 'Banking Regulation Act', 'RBI Act', 'SEBI Act',
        'Insurance Act', 'Income Tax Act', 'Companies Act', 'IBC', 'SARFAESI']

def extract_entities(text: str) -> dict:
    entities = []

    # Dates
    date_patterns = [
        r'\b\d{1,2}(?:st|nd|rd|th)?\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}\b',
        r'\b(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}\b',
        r'\b\d{1,2}/\d{1,2}/\d{4}\b',
        r'\bQ[1-4]\s+\d{4}\b',
        r'\bFY\s*\d{4}[-–]\d{2,4}\b',
        r'\b\d{4}-\d{2}-\d{2}\b'
    ]
    for pattern in date_patterns:
        for match in re.finditer(pattern, text, re.IGNORECASE):
            entities.append({'text': match.group(), 'label': 'DATE', 'start': match.start()})

    # Money amounts
    money_patterns = [
        r'Rs\.?\s*[\d,]+(?:\.\d+)?(?:\s*(?:lakh|crore|thousand|million|billion))?',
        r'INR\s*[\d,]+(?:\.\d+)?',
        r'?\s*[\d,]+(?:\.\d+)?(?:\s*(?:lakh|crore))?',
        r'[\d,]+(?:\.\d+)?\s*(?:lakh|crore|thousand)\s*rupees?'
    ]
    for pattern in money_patterns:
        for match in re.finditer(pattern, text, re.IGNORECASE):
            entities.append({'text': match.group(), 'label': 'MONEY', 'start': match.start()})

    # Regulators / Organizations
    for reg in REGULATORS:
        for match in re.finditer(r'\b' + re.escape(reg) + r'\b', text, re.IGNORECASE):
            entities.append({'text': match.group(), 'label': 'ORG', 'start': match.start()})

    # Laws
    for law in LAWS:
        for match in re.finditer(r'\b' + re.escape(law) + r'\b', text, re.IGNORECASE):
            entities.append({'text': match.group(), 'label': 'LAW', 'start': match.start()})

    # Percentages
    for match in re.finditer(r'\b\d+(?:\.\d+)?%', text):
        entities.append({'text': match.group(), 'label': 'PERCENT', 'start': match.start()})

    # Remove duplicates and sort by position
    seen = set()
    unique = []
    for e in sorted(entities, key=lambda x: x['start']):
        key = e['text'].lower()
        if key not in seen:
            seen.add(key)
            unique.append({'text': e['text'], 'label': e['label']})

    orgs = [e['text'] for e in unique if e['label'] == 'ORG']
    dates = [e['text'] for e in unique if e['label'] == 'DATE']
    money = [e['text'] for e in unique if e['label'] == 'MONEY']

    summary_parts = []
    if orgs:   summary_parts.append(f"Regulators/Orgs: {', '.join(orgs)}")
    if dates:  summary_parts.append(f"Dates: {', '.join(dates)}")
    if money:  summary_parts.append(f"Amounts: {', '.join(money)}")

    return {
        'entities': unique,
        'total_found': len(unique),
        'summary': '. '.join(summary_parts) if summary_parts else 'No key entities detected.'
    }


# --- CLAUSE CLASSIFICATION ----------------------------------------------------
CLAUSE_KEYWORDS = {
    'Penalty & Enforcement': ['penalty', 'penalize', 'fine', 'punish', 'liable', 'offence',
                               'suspension', 'cancellation', 'enforce', 'action', 'freeze'],
    'Compliance Obligation': ['must', 'shall', 'required', 'mandatory', 'comply', 'obligation',
                               'adhere', 'follow', 'ensure', 'maintain', 'submit'],
    'Indemnity & Liability': ['indemnify', 'indemnity', 'liability', 'damages', 'losses',
                               'claims', 'hold harmless', 'compensate', 'reimburse'],
    'Reporting & Disclosure': ['report', 'disclose', 'disclosure', 'filing', 'submit',
                                'quarterly', 'annually', 'audit', 'statement', 'return'],
    'KYC & AML': ['kyc', 'know your customer', 'aml', 'anti-money laundering', 'pmla',
                  'suspicious', 'transaction', 'beneficial owner', 'due diligence'],
    'Regulatory Approval': ['approve', 'approval', 'authorized', 'permit', 'license',
                             'grant', 'sanction', 'exempt', 'waiver', 'clearance'],
    'Termination & Expiry': ['terminate', 'termination', 'expiry', 'expire', 'cancel',
                              'revoke', 'withdraw', 'cease', 'end', 'lapse'],
}

def classify_clause(text: str) -> dict:
    text_lower = text.lower()
    words = re.findall(r'\b\w+\b', text_lower)
    word_set = set(words)

    scores = {}
    for clause_type, keywords in CLAUSE_KEYWORDS.items():
        matches = sum(1 for kw in keywords if kw.lower() in text_lower)
        scores[clause_type] = round(matches / len(keywords), 4)

    best_type = max(scores, key=scores.get)
    best_score = scores[best_type]

    if best_score == 0:
        best_type = 'General Compliance'
        best_score = 0.1

    notes = {
        'Penalty & Enforcement': 'This clause contains penalty provisions. Ensure strict adherence to avoid financial or legal consequences.',
        'Compliance Obligation': 'This clause mandates specific compliance actions. Review timelines and assign responsible teams.',
        'Indemnity & Liability': 'This clause involves indemnity obligations. Legal review recommended before signing.',
        'Reporting & Disclosure': 'This clause requires regular reporting. Set up automated reminders for submission deadlines.',
        'KYC & AML': 'This clause relates to KYC/AML requirements under PMLA. Verify all customer records immediately.',
        'Regulatory Approval': 'This clause involves regulatory approval. Track approval status and maintain documentation.',
        'Termination & Expiry': 'This clause covers termination conditions. Review exit obligations and notice periods.',
        'General Compliance': 'This appears to be a general compliance clause. Review for specific obligations.'
    }

    return {
        'clause_type': best_type,
        'confidence': float(min(best_score * 5, 0.99)) if best_score > 0 else 0.1,
        'all_scores': {k: float(min(v * 5, 0.99)) for k, v in scores.items()},
        'compliance_note': notes.get(best_type, 'Review this clause carefully.')
    }
