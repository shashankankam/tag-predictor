import re
from bs4 import BeautifulSoup

def clean_html(text):
    """Remove HTML tags, robust to strange markup."""
    if not isinstance(text, str):
        return ""

    try:
        # Try BeautifulSoup first
        return BeautifulSoup(text, "html.parser").get_text()
    except Exception:
        # Fallback: naive tag removal if BS4 fails
        return re.sub(r"<.*?>", " ", text)

def remove_code_blocks(text):
    """Remove <code>...</code> blocks."""
    return re.sub(r"<code>.*?</code>", " ", text, flags=re.DOTALL)

def clean_text(text):
    """Full text cleaning pipeline."""
    if not isinstance(text, str):
        return ""

    # Remove code first
    text = remove_code_blocks(text)

    # Remove HTML (robust)
    text = clean_html(text)

    # Lowercase
    text = text.lower()

    # Remove URLs
    text = re.sub(r"http[s]?://\S+", " ", text)

    # Remove special characters (keep words + numbers)
    text = re.sub(r"[^a-z0-9\s]", " ", text)

    # Remove extra spaces
    text = re.sub(r"\s+", " ", text).strip()

    return text
