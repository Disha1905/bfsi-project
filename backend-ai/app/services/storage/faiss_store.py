class FAISSStore:
    def __init__(self):
        self.index = None
        self.metadata = []

    def load(self):
        pass

    def save(self):
        pass

    def add(self, embeddings, metadata: list):
        pass

    def search(
        self, query_embedding, top_k: int = 5
    ) -> list:
        return []

faiss_store = FAISSStore()
