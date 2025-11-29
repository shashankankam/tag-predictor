from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional

from .model import predict_tags

app = FastAPI(
    title="StackOverflow Tag Predictor",
    description="Multi-label tag prediction API using TF-IDF + LinearSVC",
    version="1.0.0",
)

# CORS so your React app can call this from localhost:3000, etc.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # in production, restrict this
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class PredictRequest(BaseModel):
    title: Optional[str] = ""
    body: Optional[str] = ""
    top_k: Optional[int] = None  # optional override

class PredictResponse(BaseModel):
    tags: List[str]

@app.get("/health")
def health_check():
    return {"status": "ok"}

@app.post("/predict", response_model=PredictResponse)
def predict(request: PredictRequest):
    tags = predict_tags(request.title, request.body, request.top_k)
    return PredictResponse(tags=tags)
