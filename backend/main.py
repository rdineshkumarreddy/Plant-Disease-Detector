import os
import json
from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import sys

# Import our services
from model_service import predict_image
from llm_service import generate_farmer_explanation

app = FastAPI(title="Smart Crop Doctor API")

# Add CORS middleware for React UI to talk to the backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For hackathon
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load local JSON database
with open("disease_info.json", "r") as f:
    DISEASE_DB = json.load(f)

class PredictionResponse(BaseModel):
    disease_class: str
    disease_name: str
    confidence: float
    cause: str
    pesticides_chemical: list[str]
    pesticides_organic: list[str]
    dosage: str
    prevention: list[str]
    llm_explanation: str
    is_healthy: bool

@app.get("/")
def read_root():
    return {"message": "Welcome to Smart Crop Doctor API"}

@app.post("/predict", response_model=PredictionResponse)
async def predict_endpoint(file: UploadFile = File(...)):
    # 1. Read image
    content = await file.read()
    
    # 2. Get prediction from ML model
    predicted_class, confidence = predict_image(content)
    
    # 3. Lookup details in JSON Database
    # Using a fallback if not found in db
    db_entry = DISEASE_DB.get(predicted_class, {
        "name": predicted_class.replace("_", " "),
        "cause": "Unknown pathogen or environmental stress.",
        "pesticides_chemical": ["General broad-spectrum fungicide (consult local expert)"],
        "pesticides_organic": ["Neem Oil spray"],
        "dosage": "Follow manufacturer instructions.",
        "prevention": ["Maintain good field sanitation.", "Ensure proper irrigation."],
    })
    
    is_healthy = "healthy" in predicted_class.lower()

    # 4. Generate LLM simple explanation
    llm_exp = generate_farmer_explanation(db_entry["name"], db_entry["cause"], db_entry["prevention"])

    return PredictionResponse(
        disease_class=predicted_class,
        disease_name=db_entry["name"],
        confidence=confidence,
        cause=db_entry["cause"],
        pesticides_chemical=db_entry["pesticides_chemical"],
        pesticides_organic=db_entry["pesticides_organic"],
        dosage=db_entry["dosage"],
        prevention=db_entry["prevention"],
        llm_explanation=llm_exp,
        is_healthy=is_healthy
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
