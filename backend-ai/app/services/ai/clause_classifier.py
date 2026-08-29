CLAUSE_CLASSES = [
    'KYC & AML Obligation',
    'Reporting & Disclosure Deadline',
    'Penalty & Enforcement Clause',
    'Operational Requirement',
    'Risk Management Directive',
    'Technology & Cybersecurity Mandate',
    'General Guidance'
]

class ClauseClassifier:
    def __init__(self):
        self.model = None

    def load(self):
        pass

    def predict(self, text: str) -> dict:
        return {
            'category': 'General Guidance',
            'confidence': 0.85
        }

classifier = ClauseClassifier()
