"""FastAPI ML 서비스 메인 앱"""
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import predictions
from app.models.predictor import predictor
from app.schemas import HealthResponse


@asynccontextmanager
async def lifespan(app: FastAPI):
    """앱 시작/종료 시 실행"""
    # 시작 시: 모델 로드
    print("Loading ML models...")
    predictor.load_models()
    print(f"Models loaded: {predictor.models_loaded}")

    yield

    # 종료 시
    print("Shutting down ML service...")


app = FastAPI(
    title="MLB Stats ML Prediction Service",
    description="선수 성적 예측 API (Marcel + Ridge + XGBoost 앙상블)",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS 설정 (Express 서버에서 호출 허용)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5000",  # Express dev server
        "http://localhost:3000",  # Vite dev server (if used directly)
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 라우터 등록
app.include_router(predictions.router, prefix="/predict", tags=["predictions"])


@app.get("/health", response_model=HealthResponse)
async def health_check():
    """헬스체크"""
    return {
        "status": "healthy",
        "models_loaded": predictor.models_loaded,
        "service": "mlb-ml-prediction",
    }


@app.get("/")
async def root():
    """루트 엔드포인트"""
    return {
        "message": "MLB Stats ML Prediction Service",
        "docs": "/docs",
        "health": "/health",
    }
