class EntityExtractor:
    def __init__(self):
        self.nlp = None

    def load(self):
        pass

    def extract(self, text: str) -> dict:
        return {
            'deadlines': [],
            'penalties': [],
            'regulators': [],
            'affected_entities': []
        }

extractor = EntityExtractor()
