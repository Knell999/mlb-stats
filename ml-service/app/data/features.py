"""Feature Engineering 모듈"""
import pandas as pd
import numpy as np
from typing import Any


def extract_hitting_features(seasons: list[dict[str, Any]]) -> dict[str, float] | None:
    """타자 스탯에서 ML 피처 추출

    Args:
        seasons: 최근 3시즌 스탯 리스트

    Returns:
        피처 딕셔너리 또는 None (데이터 부족 시)
    """
    if len(seasons) < 2:  # 최소 2시즌 필요
        return None

    features = {}
    recent = seasons[-3:]  # 최근 3시즌

    for idx, season in enumerate(recent):
        prefix = f"t{idx}_"  # t0, t1, t2 (가장 오래된 것부터)

        pa = season.get("plateAppearances", 0) or season.get("atBats", 0)
        ab = season.get("atBats", 0)
        h = season.get("hits", 0)
        hr = season.get("homeRuns", 0)
        bb = season.get("baseOnBalls", 0)
        so = season.get("strikeOuts", 0)
        sb = season.get("stolenBases", 0)

        if pa == 0:
            continue

        # 비율 스탯
        features[f"{prefix}avg"] = float(season.get("avg", 0)) if isinstance(season.get("avg"), str) else h / ab if ab > 0 else 0
        features[f"{prefix}obp"] = float(season.get("obp", 0)) if isinstance(season.get("obp"), str) else 0
        features[f"{prefix}slg"] = float(season.get("slg", 0)) if isinstance(season.get("slg"), str) else 0
        features[f"{prefix}ops"] = float(season.get("ops", 0)) if isinstance(season.get("ops"), str) else 0
        features[f"{prefix}bb_rate"] = bb / pa
        features[f"{prefix}k_rate"] = so / pa
        features[f"{prefix}hr_rate"] = hr / pa
        features[f"{prefix}sb_rate"] = sb / pa

        # 카운트 스탯 (규모)
        features[f"{prefix}pa"] = pa
        features[f"{prefix}hr"] = hr
        features[f"{prefix}sb"] = sb

    # 트렌드 (가장 최근 - 이전 시즌)
    if len(recent) >= 2:
        for stat in ["avg", "obp", "slg", "ops", "bb_rate", "k_rate", "hr_rate"]:
            if f"t{len(recent)-1}_{stat}" in features and f"t{len(recent)-2}_{stat}" in features:
                features[f"delta_{stat}"] = features[f"t{len(recent)-1}_{stat}"] - features[f"t{len(recent)-2}_{stat}"]

    return features if features else None


def extract_pitching_features(seasons: list[dict[str, Any]]) -> dict[str, float] | None:
    """투수 스탯에서 ML 피처 추출"""
    if len(seasons) < 2:
        return None

    features = {}
    recent = seasons[-3:]

    for idx, season in enumerate(recent):
        prefix = f"t{idx}_"

        ip_str = season.get("inningsPitched", "0")
        ip = parse_ip(ip_str)
        so = season.get("strikeOuts", 0)
        bb = season.get("baseOnBalls", 0)
        h = season.get("hits", 0)
        hr = season.get("homeRuns", 0)

        if ip == 0:
            continue

        # 비율 스탯
        era_str = season.get("era", "0")
        features[f"{prefix}era"] = float(era_str) if isinstance(era_str, str) else era_str
        features[f"{prefix}whip"] = float(season.get("whip", 0)) if isinstance(season.get("whip"), str) else (h + bb) / ip if ip > 0 else 0
        features[f"{prefix}k9"] = (so / ip * 9) if ip > 0 else 0
        features[f"{prefix}bb9"] = (bb / ip * 9) if ip > 0 else 0
        features[f"{prefix}hr9"] = (hr / ip * 9) if ip > 0 else 0
        features[f"{prefix}k_bb_ratio"] = so / bb if bb > 0 else 0

        # FIP 근사
        fip = ((13 * hr + 3 * bb - 2 * so) / ip + 3.10) if ip > 0 else 0
        features[f"{prefix}fip"] = fip

        # 카운트
        features[f"{prefix}ip"] = ip
        features[f"{prefix}gs"] = season.get("gamesStarted", 0)

    # 트렌드
    if len(recent) >= 2:
        for stat in ["era", "whip", "k9", "bb9", "fip"]:
            if f"t{len(recent)-1}_{stat}" in features and f"t{len(recent)-2}_{stat}" in features:
                features[f"delta_{stat}"] = features[f"t{len(recent)-1}_{stat}"] - features[f"t{len(recent)-2}_{stat}"]

    return features if features else None


def parse_ip(ip_str: str | float | int) -> float:
    """IP 파싱 (예: "201.1" -> 201.333)"""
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


def add_player_features(features: dict, age: int, years_since_debut: int) -> dict:
    """선수 정보 피처 추가"""
    features["age"] = age
    features["age_squared"] = age ** 2
    features["years_since_debut"] = years_since_debut
    features["is_prime"] = 1 if 26 <= age <= 31 else 0
    return features
