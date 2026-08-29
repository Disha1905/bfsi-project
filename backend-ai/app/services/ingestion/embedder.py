class Embedder:
    def __init__(self):
        self.model = None

    def load(self):
        pass

    def embed(self, texts: list) -> list:
        return []

embedder = Embedder()

def build_initial_index():
    print('Building initial FAISS index...')
