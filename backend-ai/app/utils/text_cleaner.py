import re

def clean_text(text: str) -> str:
    text = re.sub(r'\s+', ' ', text)
    return text.strip()

def remove_headers_footers(text: str) -> str:
    lines = text.split('\n')
    cleaned = [
        line for line in lines
        if len(line.strip()) > 20
    ]
    return '\n'.join(cleaned)
