"""예측 API 라우터"""
import httpx
from datetime import datetime
from fastapi import APIRouter, HTTPException
from app.schemas import PredictionRequest, PredictionResponse, PredictedStats, AgingCurve, ModelContributions
from app.models.predictor import predictor
from app.data.constants import HITTING_AGING_CURVE, PITCHING_AGING_CURVE


router = APIRouter()
MLB_API_BASE = "https://statsapi.mlb.com/api/v1"


def calculate_confidence(seasons_count: int, age: int, total_pa_or_ip: float) -> tuple[str, list[str]]:
    """신뢰도 계산

    Returns:
        (confidence_level, factors)
    """
    factors = []

    # 시즌 수
    if seasons_count >= 5:
        score = 3
        factors.append(f"{seasons_count}시즌 MLB 경력")
    elif seasons_count >= 3:
        score = 2
        factors.append(f"{seasons_count}시즌 데이터 확보")
    else:
        score = 1
        factors.append(f"경력 {seasons_count}시즌으로 데이터 제한적")

    # 나이
    if 26 <= age <= 31:
        score += 1
        factors.append("프라임 나이 (26-31세)")
    elif age < 25:
        factors.append("젊은 선수로 변동성 존재")
    else:
        factors.append(f"나이 {age}세, 하락 곡선 진입")

    # 출장 규모
    if total_pa_or_ip > 1500:
        score += 1
        factors.append("충분한 샘플 크기")

    # 최종 판정
    if score >= 4:
        return "high", factors
    elif score >= 2:
        return "medium", factors
    else:
        return "low", factors


@router.post("/", response_model=PredictionResponse)
async def predict_player(request: PredictionRequest):
    """선수 성적 예측

    Args:
        request: 예측 요청 (player_id, seasons_ahead, type)

    Returns:
        예측 결과
    """
    player_id = request.player_id
    seasons_ahead = request.seasons_ahead
    pred_type = request.type

    # MLB API에서 선수 데이터 가져오기
    async with httpx.AsyncClient(timeout=30.0) as client:
        try:
            # 선수 정보
            player_resp = await client.get(
                f"{MLB_API_BASE}/people/{player_id}?hydrate=currentTeam"
            )
            player_data = player_resp.json()
            player = player_data.get("people", [{}])[0]

            if not player:
                raise HTTPException(status_code=404, detail="Player not found")

            player_name = player.get("fullName", "Unknown")
            current_age = player.get("currentAge", 30)
            debut_date = player.get("mlbDebutDate")

            # 데뷔 연차 계산
            years_since_debut = 0
            if debut_date:
                debut_year = int(debut_date.split("-")[0])
                years_since_debut = datetime.now().year - debut_year

            # 스탯 가져오기
            if pred_type == "hitting":
                stats_resp = await client.get(
                    f"{MLB_API_BASE}/people/{player_id}/stats?stats=yearByYear&group=hitting"
                )
            else:
                stats_resp = await client.get(
                    f"{MLB_API_BASE}/people/{player_id}/stats?stats=yearByYear&group=pitching"
                )

            stats_data = stats_resp.json()
            all_splits = stats_data.get("stats", [{}])[0].get("splits", [])

            # MLB 정규시즌만 필터링
            mlb_splits = [
                s for s in all_splits
                if s.get("sport", {}).get("abbreviation") == "MLB"
                and s.get("gameType") == "R"
            ]

            if not mlb_splits:
                raise HTTPException(
                    status_code=400,
                    detail=f"No MLB regular season {pred_type} stats found for this player"
                )

            # 스탯만 추출
            seasons = [s.get("stat", {}) for s in mlb_splits]

        except httpx.HTTPError as e:
            raise HTTPException(status_code=502, detail=f"Failed to fetch MLB data: {str(e)}")

    # 예측 수행
    predictions = []

    for i in range(1, seasons_ahead + 1):
        next_age = current_age + i
        next_season = str(datetime.now().year + i)

        if pred_type == "hitting":
            result = predictor.predict_hitting(seasons, next_age, years_since_debut)
            aging_curve = HITTING_AGING_CURVE
            peak_age = 27
        else:
            result = predictor.predict_pitching(seasons, next_age, years_since_debut)
            aging_curve = PITCHING_AGING_CURVE
            peak_age = 26

        predicted_stats = result["stats"]
        contributions = result["contributions"]

        # 신뢰도 계산
        total_sample = sum(
            s.get("plateAppearances", s.get("atBats", 0)) if pred_type == "hitting"
            else float(str(s.get("inningsPitched", "0")).split(".")[0])
            for s in seasons
        )
        confidence, factors = calculate_confidence(len(seasons), next_age, total_sample)

        predictions.append(
            PredictedStats(
                season=next_season,
                age=next_age,
                stats=predicted_stats,
                confidence=confidence,
                confidence_factors=factors,
                model_contributions=ModelContributions(**contributions),
            )
        )

    # 에이징 커브 정보
    current_mult = aging_curve.get(current_age, 1.0)
    next_mult = aging_curve.get(current_age + 1, 1.0)

    if next_mult >= current_mult:
        desc = "피크 유지 또는 상승 예상"
    elif next_mult >= 0.95:
        desc = "완만한 하락 예상"
    else:
        desc = "하락 곡선 진입"

    aging_info = AgingCurve(
        peak_age=peak_age,
        current_multiplier=round(current_mult, 3),
        next_season_multiplier=round(next_mult, 3),
        description=desc,
    )

    return PredictionResponse(
        player_id=player_id,
        player_name=player_name,
        type=pred_type,
        current_age=current_age,
        predictions=predictions,
        aging_curve=aging_info,
    )
