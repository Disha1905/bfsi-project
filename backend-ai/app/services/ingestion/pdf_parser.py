class PDFParser:
    def extract_text(self, pdf_path: str) -> str:
        return ''

    def extract_sections(self, text: str) -> list:
        return []

    def clean_text(self, text: str) -> str:
        return text.strip()

pdf_parser = PDFParser()
