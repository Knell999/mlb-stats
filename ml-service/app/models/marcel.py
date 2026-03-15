"""Marcel 프로젝션 시스템 구현"""
import numpy as np
from typing import Any
from app.data.constants import (
    LEAGUE_AVG_HITTING,
    LEAGUE_AVG_PITCHING,
    HITTING_AGING_CURVE,
    PITCHING_AGING_CURVE,
    HITTING_REGRESSION_PA,
    PITCHING_REGRESSION_IP,
)


def get_aging_multiplier(age: int, player_type: str) -> float:
    """나이에 따른 에이징 배수 반환"""
    curve = HITTING_AGING_CURVE if player_type == "hitting" else PITCHING_AGING_CURVE

    # 범위 밖 나이는 가장 가까운 값 사용
    if age < min(curve.keys()):
        return curve[min(curve.keys())]
    if age > max(curve.keys()):
        return curve[max(curve.keys())]

    return curve.get(age, 1.0)


def weighted_average_3yr(seasons: list[dict[str, Any]], stat_key: str, weights: list[float] = None) -> float:
    """최근 3시즌 가중 평균 (Marcel 기본: 5, 4, 3)"""
    if not seasons:
        return 0.0

    # 최근 3시즌만 사용
    recent = seasons[-3:]
    if weights is None:
        weights = [3, 4, 5][-len(recent):]  # 가장 최근 시즌이 5

    total_weight = sum(weights)
    weighted_sum = sum(
        season.get(stat_key, 0) * weight
        for season, weight in zip(recent, weights)
    )

    return weighted_sum / total_weight if total_weight > 0 else 0.0


def regress_to_mean(value: float, league_avg: float, player_sample: float, regression_sample: float) -> float:
    """리그 평균으로 회귀

    Args:
        value: 선수의 가중 평균 값
        league_avg: 리그 평균
        player_sample: 선수의 샘플 크기 (PA 또는 IP)
        regression_sample: 회귀 샘플 크기 (상수)

    Returns:
        회귀된 값
    """
    total_sample = player_sample + regression_sample
    if total_sample == 0:
        return league_avg

    return (value * player_sample + league_avg * regression_sample) / total_sample


def marcel_projection_hitting(seasons: list[dict], current_age: int, next_age: int) -> dict[str, float]:
    """타자 Marcel 프로젝션

    Args:
        seasons: 시즌별 스탯 리스트 (최근 순서)
        current_age: 현재 나이
        next_age: 예측 시즌 나이

    Returns:
        예측 스탯 딕셔너리
    """
    if not seasons:
        # 데이터 없으면 리그 평균 반환
        return {
            "gamesPlayed": 140,
            "atBats": 500,
            "hits": int(500 * LEAGUE_AVG_HITTING["avg"]),
            "doubles": 25,
            "triples": 3,
            "homeRuns": int(500 * LEAGUE_AVG_HITTING["hr_rate"]),
            "runs": 60,
            "rbi": 65,
            "baseOnBalls": int(550 * LEAGUE_AVG_HITTING["bb_rate"]),
            "strikeOuts": int(550 * LEAGUE_AVG_HITTING["k_rate"]),
            "stolenBases": int(550 * LEAGUE_AVG_HITTING["sb_rate"]),
            "avg": f"{LEAGUE_AVG_HITTING['avg']:.3f}",
            "obp": f"{LEAGUE_AVG_HITTING['obp']:.3f}",
            "slg": f"{LEAGUE_AVG_HITTING['slg']:.3f}",
            "ops": f"{LEAGUE_AVG_HITTING['ops']:.3f}",
        }

    # 1. 가중 평균 계산
    pa_avg = weighted_average_3yr(seasons, "plateAppearances")
    ab_avg = weighted_average_3yr(seasons, "atBats")
    h_avg = weighted_average_3yr(seasons, "hits")
    hr_avg = weighted_average_3yr(seasons, "homeRuns")
    bb_avg = weighted_average_3yr(seasons, "baseOnBalls")
    so_avg = weighted_average_3yr(seasons, "strikeOuts")
    sb_avg = weighted_average_3yr(seasons, "stolenBases")

    # 비율 스탯 계산
    avg_weighted = h_avg / ab_avg if ab_avg > 0 else LEAGUE_AVG_HITTING["avg"]
    hr_rate = hr_avg / pa_avg if pa_avg > 0 else LEAGUE_AVG_HITTING["hr_rate"]
    bb_rate = bb_avg / pa_avg if pa_avg > 0 else LEAGUE_AVG_HITTING["bb_rate"]
    k_rate = so_avg / pa_avg if pa_avg > 0 else LEAGUE_AVG_HITTING["k_rate"]

    # 2. 리그 평균으로 회귀
    avg_regressed = regress_to_mean(avg_weighted, LEAGUE_AVG_HITTING["avg"], pa_avg, HITTING_REGRESSION_PA["avg"])
    hr_rate_regressed = regress_to_mean(hr_rate, LEAGUE_AVG_HITTING["hr_rate"], pa_avg, HITTING_REGRESSION_PA["hr"])
    bb_rate_regressed = regress_to_mean(bb_rate, LEAGUE_AVG_HITTING["bb_rate"], pa_avg, HITTING_REGRESSION_PA["bb"])
    k_rate_regressed = regress_to_mean(k_rate, LEAGUE_AVG_HITTING["k_rate"], pa_avg, HITTING_REGRESSION_PA["k"])

    # 3. 에이징 조정
    aging_mult = get_aging_multiplier(next_age, "hitting")

    # 4. 예상 출장 시간 (에이징 적용)
    projected_pa = pa_avg * aging_mult
    projected_pa = max(min(projected_pa, 700), 250)  # 250~700 범위로 제한

    # 5. 최종 스탯 계산
    projected_ab = projected_pa * 0.88  # PA의 약 88%가 AB
    projected_h = projected_ab * avg_regressed * aging_mult
    projected_hr = projected_pa * hr_rate_regressed * aging_mult
    projected_bb = projected_pa * bb_rate_regressed
    projected_so = projected_pa * k_rate_regressed

    # OBP, SLG 근사
    projected_1b = projected_h - projected_hr * 1.5  # 2B, 3B 제외한 단타 근사
    projected_tb = projected_1b + projected_hr * 4 + (projected_h - projected_1b - projected_hr) * 2
    projected_obp = (projected_h + projected_bb) / projected_pa if projected_pa > 0 else LEAGUE_AVG_HITTING["obp"]
    projected_slg = projected_tb / projected_ab if projected_ab > 0 else LEAGUE_AVG_HITTING["slg"]

    return {
        "gamesPlayed": int(projected_pa / 4.2),  # 경기당 약 4.2 PA
        "plateAppearances": int(projected_pa),
        "atBats": int(projected_ab),
        "hits": int(projected_h),
        "doubles": int(projected_h * 0.20),  # 안타의 약 20%
        "triples": int(projected_h * 0.02),  # 안타의 약 2%
        "homeRuns": int(projected_hr),
        "runs": int(projected_pa * 0.12),  # PA당 약 0.12 득점
        "rbi": int(projected_pa * 0.13),    # PA당 약 0.13 타점
        "baseOnBalls": int(projected_bb),
        "strikeOuts": int(projected_so),
        "stolenBases": int(projected_pa * 0.01),  # 간단한 도루 근사
        "avg": f"{avg_regressed * aging_mult:.3f}",
        "obp": f"{projected_obp:.3f}",
        "slg": f"{projected_slg:.3f}",
        "ops": f"{projected_obp + projected_slg:.3f}",
    }


def parse_innings_pitched(ip_str: str) -> float:
    """IP 문자열 파싱 (예: "201.1" -> 201.333)"""
    try:
        if isinstance(ip_str, (int, float)):
            return float(ip_str)

        parts = str(ip_str).split(".")
        innings = float(parts[0])
        if len(parts) > 1:
            outs = float(parts[1])
            innings += outs / 3.0
        return innings
    except:
        return 0.0


def marcel_projection_pitching(seasons: list[dict], current_age: int, next_age: int) -> dict[str, float]:
    """투수 Marcel 프로젝션"""
    if not seasons:
        return {
            "gamesPlayed": 30,
            "gamesStarted": 20,
            "wins": 8,
            "losses": 8,
            "era": f"{LEAGUE_AVG_PITCHING['era']:.2f}",
            "inningsPitched": "120.0",
            "strikeOuts": 100,
            "baseOnBalls": 40,
            "hits": 110,
            "homeRuns": 15,
            "whip": f"{LEAGUE_AVG_PITCHING['whip']:.2f}",
        }

    # IP 파싱 및 가중 평균
    ip_values = [parse_innings_pitched(s.get("inningsPitched", 0)) for s in seasons[-3:]]
    weights = [3, 4, 5][-len(ip_values):]
    ip_avg = sum(ip * w for ip, w in zip(ip_values, weights)) / sum(weights) if weights else 0

    so_avg = weighted_average_3yr(seasons, "strikeOuts")
    bb_avg = weighted_average_3yr(seasons, "baseOnBalls")
    h_avg = weighted_average_3yr(seasons, "hits")
    hr_avg = weighted_average_3yr(seasons, "homeRuns")

    # 비율 계산
    k9 = (so_avg / ip_avg * 9) if ip_avg > 0 else LEAGUE_AVG_PITCHING["k9"]
    bb9 = (bb_avg / ip_avg * 9) if ip_avg > 0 else LEAGUE_AVG_PITCHING["bb9"]
    hr9 = (hr_avg / ip_avg * 9) if ip_avg > 0 else LEAGUE_AVG_PITCHING["hr9"]
    whip = ((bb_avg + h_avg) / ip_avg) if ip_avg > 0 else LEAGUE_AVG_PITCHING["whip"]

    # 회귀
    k9_regressed = regress_to_mean(k9, LEAGUE_AVG_PITCHING["k9"], ip_avg, PITCHING_REGRESSION_IP["k9"])
    bb9_regressed = regress_to_mean(bb9, LEAGUE_AVG_PITCHING["bb9"], ip_avg, PITCHING_REGRESSION_IP["bb9"])
    whip_regressed = regress_to_mean(whip, LEAGUE_AVG_PITCHING["whip"], ip_avg, PITCHING_REGRESSION_IP["whip"])

    # 에이징
    aging_mult = get_aging_multiplier(next_age, "pitching")
    projected_ip = ip_avg * aging_mult
    projected_ip = max(min(projected_ip, 220), 30)

    # 최종 스탯
    projected_so = (k9_regressed / 9) * projected_ip * aging_mult
    projected_bb = (bb9_regressed / 9) * projected_ip
    projected_whip = whip_regressed / aging_mult  # WHIP은 낮을수록 좋으므로 역수
    projected_h = projected_whip * projected_ip - projected_bb

    # ERA 근사 (FIP 기반)
    projected_hr = (hr9 / 9) * projected_ip
    fip_approx = ((13 * projected_hr + 3 * projected_bb - 2 * projected_so) / projected_ip) + 3.10
    projected_era = fip_approx / aging_mult  # 나이 들수록 ERA 상승

    return {
        "gamesPlayed": int(projected_ip / 5.5),  # 경기당 약 5.5 IP
        "gamesStarted": int(projected_ip / 6) if projected_ip > 100 else 0,
        "wins": int(projected_ip / 15),
        "losses": int(projected_ip / 15),
        "saves": 0,
        "era": f"{projected_era:.2f}",
        "inningsPitched": f"{projected_ip:.1f}",
        "strikeOuts": int(projected_so),
        "baseOnBalls": int(projected_bb),
        "hits": int(projected_h),
        "homeRuns": int(projected_hr),
        "whip": f"{projected_whip:.2f}",
        "strikeoutsPer9Inn": f"{k9_regressed * aging_mult:.1f}",
        "walksPer9Inn": f"{bb9_regressed:.1f}",
    }
