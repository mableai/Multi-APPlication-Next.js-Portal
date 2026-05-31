from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator
import numpy as np
from typing import List, Optional
import logging
from datetime import datetime

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Housing Price Prediction API",
    description="API for predicting housing prices",
    version="2.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

model = None
metadata = None
using_mock_model = False


class PropertyData(BaseModel):
    bedrooms: int = Field(..., ge=1, le=20, description="卧室数量 (1-20)")
    bathrooms: float = Field(..., ge=1, le=10, description="卫生间数量 (1-10)")
    sqft: float = Field(..., gt=100, le=10000, description="面积 (平方英尺)")
    location: str = Field(..., description="位置: urban, suburban, rural")
    yearBuilt: int = Field(..., ge=1800, le=2026, description="建造年份")
    condition: str = Field(..., description="状况: poor, fair, good, excellent")

    @field_validator('location')
    @classmethod
    def validate_location(cls, v):
        if v not in ['urban', 'suburban', 'rural']:
            raise ValueError('Location must be urban, suburban, or rural')
        return v

    @field_validator('condition')
    @classmethod
    def validate_condition(cls, v):
        if v not in ['poor', 'fair', 'good', 'excellent']:
            raise ValueError('Condition must be poor, fair, good, or excellent')
        return v


class EstimateResponse(BaseModel):
    estimatedValue: float
    confidence: float
    timestamp: str
    location_multiplier: float
    condition_multiplier: float
    feature_breakdown: dict


class BatchEstimateRequest(BaseModel):
    properties: List[PropertyData]


class BatchEstimateResponse(BaseModel):
    estimates: List[EstimateResponse]


class MockModel:
    """Mock model for demonstration when real model is not available"""

    def predict(self, features):
        base = 200000
        price = base + features[0][0]*30000 + features[0][1]*25000 + features[0][2]*150 + features[0][4]*100 - 200000
        loc = {'urban':1.3,'suburban':1.1,'rural':0.8}
        cond = {'poor':0.7,'fair':0.85,'good':1.0,'excellent':1.2}
        price *= loc.get(features[0][3],1.0) * cond.get(features[0][5],1.0)
        return [max(price,50000)]

    def predict_proba(self, features):
        return [[0.85 + np.random.rand()*0.1]]


def encode_property(data: PropertyData):
    """Convert PropertyData to numpy array for model prediction"""
    loc_map = {'urban':0,'suburban':1,'rural':2}
    cond_map = {'poor':0,'fair':1,'good':2,'excellent':3}
    lot_size = data.sqft * 2.5
    distance_to_city_center = 10.0
    school_rating = 7.0
    return np.array([[
        data.sqft,
        data.bedrooms,
        data.bathrooms,
        data.yearBuilt,
        lot_size,
        distance_to_city_center,
        school_rating
    ]])


def calculate_confidence(sqft: float, bedrooms: int, bathrooms: float) -> float:
    """Calculate confidence score based on property completeness"""
    base = 0.85
    if sqft >= 1000 and sqft <= 5000:
        base += 0.05
    if bedrooms >= 2 and bedrooms <= 5:
        base += 0.03
    if bathrooms >= 1.5 and bathrooms <= 4:
        base += 0.02
    return min(base + np.random.rand()*0.05, 0.99)


def get_feature_breakdown(data: PropertyData, base_price: float, loc_mult: float, cond_mult: float) -> dict:
    """Generate detailed feature breakdown for transparency"""
    return {
        "base_price": base_price,
        "bedrooms_contribution": data.bedrooms * 30000,
        "bathrooms_contribution": data.bathrooms * 25000,
        "sqft_contribution": data.sqft * 150,
        "year_built_contribution": (data.yearBuilt - 2000) * 100,
        "location_multiplier": loc_mult,
        "condition_multiplier": cond_mult,
        "adjustments": {
            "location": f"{data.location} ({(loc_mult-1)*100:+.0f}%)",
            "condition": f"{data.condition} ({(cond_mult-1)*100:+.0f}%)"
        }
    }


@app.on_event("startup")
async def startup_event():
    """Initialize model on startup"""
    global model, metadata, using_mock_model
    try:
        import joblib
        model = joblib.load("model.pkl")
        metadata = joblib.load("model_metadata.pkl")
        using_mock_model = False
        logger.info("Real model loaded successfully")
    except Exception as e:
        logger.warning(f"Could not load real model: {e}, using mock model")
        model = MockModel()
        using_mock_model = True


@app.get("/api/health")
async def health():
    return {
        "status": "healthy",
        "model_type": "Mock" if using_mock_model else "Real",
        "timestamp": datetime.now().isoformat()
    }


@app.get("/api/model-info")
async def model_info():
    """Get model information"""
    if using_mock_model:
        return {
            "model_type": "Mock Linear Regression",
            "features": ["bedrooms", "bathrooms", "sqft", "location", "yearBuilt", "condition"],
            "note": "Running in demo mode without trained model"
        }
    return metadata


@app.post("/api/predict", response_model=EstimateResponse)
async def predict(data: PropertyData):
    """Predict property value with detailed breakdown"""
    try:
        x = encode_property(data)
        pred = model.predict(x)
        conf = calculate_confidence(data.sqft, data.bedrooms, data.bathrooms)

        loc_mults = {'urban': 1.3, 'suburban': 1.1, 'rural': 0.8}
        cond_mults = {'poor': 0.7, 'fair': 0.85, 'good': 1.0, 'excellent': 1.2}

        loc_mult = loc_mults.get(data.location, 1.0)
        cond_mult = cond_mults.get(data.condition, 1.0)

        base_price = 200000
        feature_breakdown = get_feature_breakdown(data, base_price, loc_mult, cond_mult)

        return EstimateResponse(
            estimatedValue=round(float(pred[0]), 2),
            confidence=round(float(conf), 4),
            timestamp=datetime.now().isoformat(),
            location_multiplier=loc_mult,
            condition_multiplier=cond_mult,
            feature_breakdown=feature_breakdown
        )
    except Exception as e:
        logger.error(f"Prediction error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/predict/batch", response_model=BatchEstimateResponse)
async def predict_batch(request: BatchEstimateRequest):
    """Batch predict multiple properties"""
    if len(request.properties) > 10:
        raise HTTPException(status_code=400, detail="Maximum 10 properties per batch")

    estimates = []
    for prop in request.properties:
        result = await predict(prop)
        estimates.append(result)

    return BatchEstimateResponse(estimates=estimates)


@app.get("/api/validate")
async def validate_params():
    """Get validation rules for property parameters"""
    return {
        "bedrooms": {"min": 1, "max": 20, "description": "卧室数量"},
        "bathrooms": {"min": 1, "max": 10, "description": "卫生间数量"},
        "sqft": {"min": 100, "max": 10000, "description": "面积 (平方英尺)"},
        "location": {"values": ["urban", "suburban", "rural"], "description": "位置"},
        "yearBuilt": {"min": 1800, "max": 2026, "description": "建造年份"},
        "condition": {"values": ["poor", "fair", "good", "excellent"], "description": "房屋状况"}
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
