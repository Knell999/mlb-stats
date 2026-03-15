# MLB Stats ML Prediction Service

선수 성적 예측을 위한 FastAPI 기반 머신러닝 서비스

## 기능

- **Marcel 프로젝션 시스템**: 세이버메트릭스 표준 베이스라인 예측
- **앙상블 모델**: Marcel + Ridge Regression + XGBoost (향후 학습 후 활성화)
- **에이징 커브 적용**: 나이별 성적 변화 반영
- **리그 평균 회귀**: 소량 데이터 안정화

## 설치 및 실행

### 1. 가상환경 생성 및 활성화

```bash
cd ml-service
python3 -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
```

### 2. 의존성 설치

```bash
pip install -r requirements.txt
```

### 3. ML 서비스 시작

```bash
# 개발 모드 (자동 리로드)
uvicorn app.main:app --reload --port 8000

# 프로덕션 모드
uvicorn app.main:app --port 8000
```

서비스가 http://localhost:8000 에서 실행됩니다.

## API 엔드포인트

### 헬스체크

```bash
GET /health
```

**응답 예시:**
```json
{
  "status": "healthy",
  "models_loaded": false,
  "service": "mlb-ml-prediction"
}
```

### 선수 성적 예측

```bash
POST /predict/
Content-Type: application/json

{
  "player_id": 660271,
  "seasons_ahead": 1,
  "type": "hitting"
}
```

**응답 예시 (Shohei Ohtani):**
```json
{
  "player_id": 660271,
  "player_name": "Shohei Ohtani",
  "type": "hitting",
  "current_age": 31,
  "predictions": [
    {
      "season": "2027",
      "age": 32,
      "stats": {
        "gamesPlayed": 158,
        "homeRuns": 41,
        "avg": "0.254",
        "ops": "0.847"
      },
      "confidence": "high",
      "confidence_factors": [
        "8시즌 MLB 경력",
        "충분한 샘플 크기"
      ],
      "model_contributions": {
        "marcel": 1.0,
        "ridge": 0.0,
        "xgboost": 0.0
      }
    }
  ],
  "aging_curve": {
    "peak_age": 27,
    "current_multiplier": 0.97,
    "next_season_multiplier": 0.955,
    "description": "완만한 하락 예상"
  }
}
```

## 테스트

### curl로 직접 테스트

```bash
# 타자 예측
curl -X POST 'http://localhost:8000/predict/' \
  -H 'Content-Type: application/json' \
  -d '{"player_id":660271,"seasons_ahead":1,"type":"hitting"}'

# 투수 예측
curl -X POST 'http://localhost:8000/predict/' \
  -H 'Content-Type: application/json' \
  -d '{"player_id":594798,"seasons_ahead":1,"type":"pitching"}'
```

### Express 프록시를 통한 테스트

Express 서버가 실행 중일 때:

```bash
curl 'http://localhost:5000/api/players/660271/predictions?type=hitting'
```

## 프로젝트 구조

```
ml-service/
├── app/
│   ├── main.py              # FastAPI 앱
│   ├── schemas.py           # Pydantic 모델
│   ├── routers/
│   │   └── predictions.py   # 예측 API
│   ├── models/
│   │   ├── marcel.py        # Marcel 프로젝션
│   │   ├── predictor.py     # 앙상블 예측기
│   │   └── trainer.py       # 학습 파이프라인 (향후)
│   └── data/
│       ├── constants.py     # 리그 평균, 에이징 커브
│       ├── features.py      # 피처 엔지니어링
│       └── collector.py     # 데이터 수집
├── trained_models/          # 학습된 모델 (.joblib)
├── data/                    # 학습 데이터
└── requirements.txt
```

## 다음 단계 (향후 작업)

1. **데이터 수집**: `scripts/collect_data.py`로 2000~2024 MLB 데이터 수집
2. **모델 학습**: `scripts/train.py`로 Ridge + XGBoost 학습
3. **모델 배포**: `trained_models/`에 저장된 모델 자동 로드

## 주요 알고리즘

### Marcel 프로젝션
- 최근 3시즌 가중평균 (5:4:3)
- 리그 평균 회귀
- 에이징 커브 적용
- 출장 시간 환산

### 타자 피처
- 비율: AVG, OBP, SLG, OPS, BB%, K%, HR/PA
- 트렌드: 시즌 간 변화량
- 선수 정보: age, age², 프라임 여부

### 투수 피처
- 비율: ERA, WHIP, K/9, BB/9, FIP
- 트렌드: 시즌 간 변화량
- 선수 타입: 선발/불펜 구분

## 라이선스

MIT
