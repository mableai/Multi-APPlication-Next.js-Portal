from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import numpy as np
from datetime import datetime

app = FastAPI(title="Property Estimator API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class PropertyData(BaseModel):
    bedrooms: int
    bathrooms: float
    sqft: float
    location: str
    yearBuilt: int
    condition: str

class EstimateResponse(BaseModel):
    estimatedValue: float
    confidence: float
    timestamp: str

class MockModel:
    def predict(self, features):
        base = 200000
        price = base + features[0][0]*30000 + features[0][1]*25000 + features[0][2]*150 + features[0][4]*100 - 200000
        loc = {'urban':1.3,'suburban':1.1,'rural':0.8}
        cond = {'poor':0.7,'fair':0.85,'good':1.0,'excellent':1.2}
        price *= loc.get(features[0][3],1.0) * cond.get(features[0][5],1.0)
        return [max(price,50000)]

    def predict_proba(self,features):
        return [[0.85 + np.random.rand()*0.1]]

model = MockModel()

def encode(data):
    loc = {'urban':0,'suburban':1,'rural':2}
    cond = {'poor':0,'fair':1,'good':2,'excellent':3}
    return np.array([[data.bedrooms,data.bathrooms,data.sqft,loc[data.location],data.yearBuilt,cond[data.condition]]])

@app.post("/api/predict",response_model=EstimateResponse)
async def predict(data:PropertyData):
    try:
        x = encode(data)
        pred = model.predict(x)
        conf = model.predict_proba(x)[0][0]
        return EstimateResponse(estimatedValue=round(pred[0],2),confidence=round(float(conf),4),timestamp=datetime.now().isoformat())
    except Exception as e:
        raise HTTPException(status_code=500,detail=str(e))

@app.get("/api/health")
async def health():
    return {"status":"healthy"}
