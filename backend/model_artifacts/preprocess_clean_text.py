import re
from bs4 import BeautifulSoup

def clean_html(text: str) -> str:
    """Remove HTML tags, robust to strange markup."""
    if not isinstance(text, str):
        return ""

    try:
        # Built-in parser is usually enough and doesn't require lxml
        return BeautifulSoup(text, "html.parser").get_text()
    except Exception:
        # Fallback: naive strip of anything that looks like a tag
        return re.sub(r"<.*?>", " ", text)

def remove_code_blocks(text: str) -> str:
    """Remove <code>...</code> blocks."""
    if not isinstance(text, str):
        return ""
    return re.sub(r"<code>.*?</code>", " ", text, flags=re.DOTALL)

def clean_text(text):
    """Full text cleaning pipeline. This MUST match the training logic."""
    if not isinstance(text, str):
        return ""

    # 1) Remove code blocks first
    text = remove_code_blocks(text)

    # 2) Strip HTML tags
    text = clean_html(text)

    # 3) Lowercase
    text = text.lower()

    # 4) Remove URLs
    text = re.sub(r"http[s]?://\S+", " ", text)

    # 5) Keep only letters, numbers, and spaces
    text = re.sub(r"[^a-z0-9\s]", " ", text)

    # 6) Collapse multiple spaces
    text = re.sub(r"\s+", " ", text).strip()

    return text
