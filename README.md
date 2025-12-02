# 🚀 Tag Predictor -- Full Stack Machine Learning App

A full-stack ML application that predicts relevant tags for a given
question or post (similar to StackOverflow tagging).\
This project includes:

-   **A FastAPI backend** with a trained Linear SVC model (stored via
    Git LFS)
-   **A modern React + Vite + TypeScript + TailwindCSS frontend**
-   End-to-end text preprocessing, vectorization, multi-label
    prediction, and thresholding
-   Clean and structured repository layout suitable for open-source use

------------------------------------------------------------------------

## 📌 Features

### 🔧 Backend (FastAPI)

-   Preprocessing pipeline (cleaning, tokenizing, normalization)
-   TF-IDF vectorization
-   Linear SVC classifier for multilabel tag prediction
-   Optimized per-label thresholding (`svc_best_thresholds.npy`)
-   Clean REST endpoint: `/predict`
-   Model & artifacts loaded at startup for fast inference

### 🎨 Frontend (React + Vite + Tailwind)

-   Modern full-screen Tailwind UI
-   Title + Body input fields
-   Configurable "Top K tags" field
-   Tag result pills
-   Error handling + API latency awareness
-   Talks to backend via configurable `.env` (`VITE_API_BASE_URL`)

### 📦 Git LFS (Large File Storage)

The trained model (`linear_svc_model.joblib`) is tracked using **Git
LFS** because it exceeds GitHub's 100 MB limit.

------------------------------------------------------------------------

# 📂 Project Structure

    tag_predictor/
    │
    ├── backend/
    │   ├── app/
    │   │   ├── main.py
    │   │   └── model.py
    │   ├── model_artifacts/
    │   │   ├── linear_svc_model.joblib        ← stored via Git LFS
    │   │   ├── tfidf_vectorizer.joblib
    │   │   ├── label_binarizer.joblib
    │   │   ├── svc_best_thresholds.npy
    │   │   └── preprocess_clean_text.py
    │   ├── src/
    │   │   ├── preprocess.py
    │   │   ├── util.py
    │   │   └── __init__.py
    │   └── requirements.txt
    │
    ├── frontend/
    │   ├── src/
    │   │   ├── App.tsx
    │   │   ├── main.tsx
    │   │   └── index.css
    │   ├── index.html
    │   ├── tailwind.config.js
    │   ├── postcss.config.js
    │   └── package.json
    │
    ├── notebooks/
    │   └── 01_ead.ipynb
    │
    ├── README.md
    └── .gitignore

------------------------------------------------------------------------

# ⚙️ Prerequisites

Make sure you have installed:

-   **Python 3.9+**
-   **Node.js 18+ (preferably Node 22)**
-   **Git LFS**

### Install Git LFS (required for model file)

``` bash
git lfs install
```

If cloning for the first time:

``` bash
git clone https://github.com/<your-username>/tag-predictor.git
cd tag-predictor
git lfs pull
```

This ensures the ML model downloads correctly.

------------------------------------------------------------------------

# 🖥️ Backend -- Setup & Run

Navigate to the backend:

``` bash
cd backend
```

### Install Python dependencies:

``` bash
pip install -r requirements.txt
```

### Run FastAPI server (dev mode):

``` bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Example Predict Request

POST `http://localhost:8000/predict`:

``` json
{
  "title": "ASP.NET Site Maps",
  "body": "Has anyone got experience creating SQL-based ASP.NET site-map providers?",
  "top_k": 5
}
```

Response:

``` json
{
  "tags": [
    "asp.net",
    "menu",
    "google-maps",
    "c#",
    "joomla"
  ]
}
```

------------------------------------------------------------------------

# 🌐 Frontend -- Setup & Run

Navigate to the frontend:

``` bash
cd frontend
```

### Install dependencies:

``` bash
npm install
```

### Start the development server:

``` bash
npm run dev
```

Now open:

    http://localhost:5173

### Frontend Configuration

Create a `.env` file inside `/frontend/`:

    VITE_API_BASE_URL=http://localhost:8000

Or point it to your hosted API:

    VITE_API_BASE_URL=http://linuxrnd.centralindia.cloudapp.azure.com:8000

------------------------------------------------------------------------

# 🔍 How It Works (Short Technical Summary)

1.  Text (title + body) is cleaned and normalized.
2.  TF-IDF transforms the text into a numerical feature vector.
3.  The Linear SVC model predicts raw decision function scores.
4.  Thresholds (`svc_best_thresholds.npy`) determine which tags to
    activate.
5.  Results are mapped back to tag names using `label_binarizer.joblib`.
6.  Response returned to the frontend as a clean `{"tags": [...]}`
    array.

------------------------------------------------------------------------

# 🧹 Development Notes

-   Model artifacts are small except for the SVC model (\~381 MB).
-   Git LFS is used to store the large model file.
-   Notebooks are kept for experimentation and are optional.
-   Frontend uses TailwindCSS v4 with `@tailwindcss/postcss`.

------------------------------------------------------------------------

# 📘 Future Enhancements (Optional)

-   Add tag confidence scores\
-   Display API latency\
-   Local history panel (stores past predictions)\
-   Deploy backend via Docker or Azure App Service\
-   Deploy frontend to Vercel or Netlify\
-   Improve UI with shadcn/ui components

------------------------------------------------------------------------

# 🙌 Acknowledgements

This project was built as a full-stack learning + ML deployment
exercise, combining:

-   FastAPI\
-   Scikit-learn\
-   React + Vite\
-   TailwindCSS\
-   Git LFS

------------------------------------------------------------------------

# 🎉 All Set!

Your repository is now clean, production-ready, and easy for anyone to
clone and run.
