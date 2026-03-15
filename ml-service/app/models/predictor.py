"""통합 예측기 (앙상블 블렌딩)"""
import os
import joblib
import numpy as np
from pathlib import Path
from typing import Any
from app.models.marcel import marcel_projection_hitting, marcel_projection_pitching
from app.data.features import (
    extract_hitting_features,
    extract_pitching_features,
    add_player_features,
)


class EnsemblePredictor:
    """Marcel + Ridge + XGBoost 앙상블 예측기"""

    def __init__(self):
        self.models = {
            "hitter_ridge": None,
            "hitter_xgb": None,
            "pitcher_ridge": None,
            "pitcher_xgb": None,
        }
        self.models_loaded = False

    def load_models(self):
        """학습된 모델 로드"""
        model_dir = Path(__file__).parent.parent.parent / "trained_models"

        try:
            for model_name in self.models.keys():
                model_path = model_dir / f"{model_name}.joblib"
                if model_path.exists():
                    self.models[model_name] = joblib.load(model_path)
                    print(f"Loaded model: {model_name}")
                else:
                    print(f"Warning: Model not found: {model_name}")

            self.models_loaded = any(m is not None for m in self.models.values())
        except Exception as e:
            print(f"Error loading models: {e}")
            self.models_loaded = False

    def predict_hitting(
        self,
        seasons: list[dict],
        age: int,
        years_since_debut: int,
    ) -> dict[str, Any]:
        """타자 예측 (앙상블)

        Args:
            seasons: 시즌별 스탯
            age: 다음 시즌 나이
            years_since_debut: 데뷔 후 연차

        Returns:
            예측 결과 및 모델 기여도
        """
        # Marcel 프로젝션 (항상 사용)
        marcel_pred = marcel_projection_hitting(seasons, age - 1, age)

        # ML 모델 피처 추출
        ml_features = extract_hitting_features(seasons)

        if ml_features and self.models.get("hitter_ridge"):
            # 선수 정보 추가
            ml_features = add_player_features(ml_features, age, years_since_debut)

            # Ridge 예측
            ridge_pred = self._predict_with_model(
                self.models["hitter_ridge"], ml_features, "hitting"
            )

            # XGBoost 예측
            xgb_pred = self._predict_with_model(
                self.models["hitter_xgb"], ml_features, "hitting"
            ) if self.models.get("hitter_xgb") else None

            # 앙상블 블렌딩 (Marcel 40%, Ridge 30%, XGBoost 30%)
            if xgb_pred:
                blended = self._blend_predictions(
                    marcel_pred, ridge_pred, xgb_pred,
                    weights=[0.4, 0.3, 0.3]
                )
                contributions = {"marcel": 0.4, "ridge": 0.3, "xgboost": 0.3}
            else:
                # XGBoost 없으면 Marcel 60%, Ridge 40%
                blended = self._blend_predictions(
                    marcel_pred, ridge_pred, None,
                    weights=[0.6, 0.4, 0.0]
                )
                contributions = {"marcel": 0.6, "ridge": 0.4, "xgboost": 0.0}

            return {"stats": blended, "contributions": contributions}
        else:
            # ML 모델 없으면 Marcel만 사용
            return {
                "stats": marcel_pred,
                "contributions": {"marcel": 1.0, "ridge": 0.0, "xgboost": 0.0}
            }

    def predict_pitching(
        self,
        seasons: list[dict],
        age: int,
        years_since_debut: int,
    ) -> dict[str, Any]:
        """투수 예측 (앙상블)"""
        marcel_pred = marcel_projection_pitching(seasons, age - 1, age)

        ml_features = extract_pitching_features(seasons)

        if ml_features and self.models.get("pitcher_ridge"):
            ml_features = add_player_features(ml_features, age, years_since_debut)

            ridge_pred = self._predict_with_model(
                self.models["pitcher_ridge"], ml_features, "pitching"
            )

            xgb_pred = self._predict_with_model(
                self.models["pitcher_xgb"], ml_features, "pitching"
            ) if self.models.get("pitcher_xgb") else None

            if xgb_pred:
                blended = self._blend_predictions(
                    marcel_pred, ridge_pred, xgb_pred,
                    weights=[0.4, 0.3, 0.3]
                )
                contributions = {"marcel": 0.4, "ridge": 0.3, "xgboost": 0.3}
            else:
                blended = self._blend_predictions(
                    marcel_pred, ridge_pred, None,
                    weights=[0.6, 0.4, 0.0]
                )
                contributions = {"marcel": 0.6, "ridge": 0.4, "xgboost": 0.0}

            return {"stats": blended, "contributions": contributions}
        else:
            return {
                "stats": marcel_pred,
                "contributions": {"marcel": 1.0, "ridge": 0.0, "xgboost": 0.0}
            }

    def _predict_with_model(self, model, features: dict, type: str) -> dict:
        """단일 ML 모델로 예측 (placeholder - 실제로는 학습 후 구현)"""
        # TODO: 실제 모델 학습 후 구현
        # 현재는 Marcel과 유사한 결과 반환 (모델 없음)
        return {}

    def _blend_predictions(
        self,
        marcel: dict,
        ridge: dict,
        xgb: dict | None,
        weights: list[float]
    ) -> dict:
        """예측 블렌딩

        현재는 Marcel만 사용. 모델 학습 후 실제 블렌딩 로직 구현 예정
        """
        # TODO: Ridge, XGBoost 예측 결과를 가중 평균
        # 현재는 Marcel 결과 그대로 반환
        return marcel


# 전역 예측기 인스턴스
predictor = EnsemblePredictor()
