from datetime import datetime

def normalize_date(date_str: str):
    formats = [
        '%d-%m-%Y', '%d/%m/%Y',
        '%B %d, %Y', '%d %B %Y',
        '%Y-%m-%d'
    ]
    for fmt in formats:
        try:
            return datetime.strptime(
                date_str.strip(), fmt
            )
        except ValueError:
            continue
    return None
