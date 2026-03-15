"""Pydantic 스키마 정의"""
from typing import Literal
from pydantic import BaseModel, Field


class PredictionRequest(BaseModel):
    """예측 요청"""
    player_id: int = Field(..., description="MLB 선수 ID")
    seasons_ahead: int = Field(1, ge=1, le=3, description="예측할 시즌 수 (1~3)")
    type: Literal["hitting", "pitching"] = Field(..., description="예측 타입")


class ModelContributions(BaseModel):
    """모델별 기여도"""
    marcel: float = Field(..., description="Marcel 프로젝션 가중치")
    ridge: float = Field(..., description="Ridge Regression 가중치")
    xgboost: float = Field(..., description="XGBoost 가중치")


class PredictedStats(BaseModel):
    """예측된 시즌 스탯"""
    season: str = Field(..., description="예측 시즌 (예: '2026')")
    age: int = Field(..., description="예측 시즌의 선수 나이")
    stats: dict[str, float | str] = Field(..., description="예측 스탯 딕셔너리")
    confidence: Literal["high", "medium", "low"] = Field(..., description="신뢰도")
    confidence_factors: list[str] = Field(..., description="신뢰도 판단 근거")
    model_contributions: ModelContributions = Field(..., description="모델별 기여도")


class AgingCurve(BaseModel):
    """에이징 커브 정보"""
    peak_age: int = Field(..., description="피크 나이")
    current_multiplier: float = Field(..., description="현재 나이 배수")
    next_season_multiplier: float = Field(..., description="다음 시즌 배수")
    description: str = Field(..., description="에이징 커브 설명")


class PredictionResponse(BaseModel):
    """예측 응답"""
    player_id: int
    player_name: str
    type: Literal["hitting", "pitching"]
    current_age: int
    predictions: list[PredictedStats]
    aging_curve: AgingCurve


class HealthResponse(BaseModel):
    """헬스체크 응답"""
    status: str
    models_loaded: bool
    service: str
