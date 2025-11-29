from pathlib import Path
import joblib
import numpy as np

# Import the same clean_text you used in the notebook
from model_artifacts.preprocess_clean_text import clean_text

BASE_DIR = Path(__file__).resolve().parent.parent
ARTIFACTS_DIR = BASE_DIR / "model_artifacts"

# Load artifacts once at import time
vectorizer = joblib.load(ARTIFACTS_DIR / "tfidf_vectorizer.joblib")
mlb = joblib.load(ARTIFACTS_DIR / "label_binarizer.joblib")
svc_clf = joblib.load(ARTIFACTS_DIR / "linear_svc_model.joblib")
svc_best_thresholds = np.load(ARTIFACTS_DIR / "svc_best_thresholds.npy")

def predict_tags(title: str | None, body: str | None, top_k: int | None = None):
    """
    Given a title + body, return predicted tags.
    If top_k is provided, return the top_k highest scoring tags.
    Otherwise, use per-label thresholds.
    """
    title = title or ""
    body = body or ""
    raw_text = f"{title} {body}"

    # Use the same cleaning as training
    clean = clean_text(raw_text)

    # Vectorize
    X_vec = vectorizer.transform([clean])

    # Get decision scores from LinearSVC
    scores = svc_clf.decision_function(X_vec)[0]  # shape: (num_labels,)

    if top_k is not None and top_k > 0:
        # Top-k by score
        top_indices = np.argsort(scores)[::-1][:top_k]
        tags = [mlb.classes_[i] for i in top_indices]
        return tags

    # Threshold-based multi-label prediction
    mask = scores >= svc_best_thresholds
    indices = np.where(mask)[0]
    tags = [mlb.classes_[i] for i in indices]

    return tags
