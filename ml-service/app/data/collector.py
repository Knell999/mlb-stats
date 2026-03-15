"""MLB API 데이터 수집 모듈"""
import asyncio
import httpx
from typing import Any


MLB_API_BASE = "https://statsapi.mlb.com/api/v1"


async def fetch_player_stats(client: httpx.AsyncClient, player_id: int) -> dict[str, Any] | None:
    """선수 통계 가져오기"""
    try:
        # 선수 정보
        player_resp = await client.get(f"{MLB_API_BASE}/people/{player_id}?hydrate=currentTeam")
        player_data = player_resp.json()
        player = player_data.get("people", [{}])[0]

        if not player:
            return None

        # 타격/투구 스탯
        hitting_resp = await client.get(
            f"{MLB_API_BASE}/people/{player_id}/stats?stats=yearByYear&group=hitting"
        )
        pitching_resp = await client.get(
            f"{MLB_API_BASE}/people/{player_id}/stats?stats=yearByYear&group=pitching"
        )

        hitting_data = hitting_resp.json()
        pitching_data = pitching_resp.json()

        # MLB 정규시즌 필터링
        hitting_splits = [
            s for s in hitting_data.get("stats", [{}])[0].get("splits", [])
            if s.get("sport", {}).get("abbreviation") == "MLB" and s.get("gameType") == "R"
        ]

        pitching_splits = [
            s for s in pitching_data.get("stats", [{}])[0].get("splits", [])
            if s.get("sport", {}).get("abbreviation") == "MLB" and s.get("gameType") == "R"
        ]

        return {
            "player_id": player.get("id"),
            "player_name": player.get("fullName"),
            "birth_date": player.get("birthDate"),
            "mlb_debut": player.get("mlbDebutDate"),
            "hitting_splits": hitting_splits,
            "pitching_splits": pitching_splits,
        }

    except Exception as e:
        print(f"Error fetching player {player_id}: {e}")
        return None


async def collect_all_players(start_year: int = 2000, end_year: int = 2024):
    """모든 시즌의 선수 데이터 수집 (대규모 작업)

    주의: 이 함수는 수천 명의 선수 데이터를 수집하므로 시간이 오래 걸립니다.
    실제 사용 시 scripts/collect_data.py에서 호출합니다.
    """
    async with httpx.AsyncClient(timeout=30.0) as client:
        all_player_ids = set()

        # 각 시즌별 선수 목록 수집
        for year in range(start_year, end_year + 1):
            try:
                resp = await client.get(f"{MLB_API_BASE}/sports/1/players?season={year}")
                data = resp.json()
                players = data.get("people", [])

                for player in players:
                    all_player_ids.add(player.get("id"))

                print(f"Year {year}: {len(players)} players")
                await asyncio.sleep(0.1)  # Rate limiting

            except Exception as e:
                print(f"Error fetching year {year}: {e}")

        print(f"Total unique players: {len(all_player_ids)}")

        # 각 선수별 상세 스탯 수집 (이 부분이 시간이 오래 걸림)
        player_data_list = []
        for idx, player_id in enumerate(all_player_ids):
            if idx % 100 == 0:
                print(f"Progress: {idx}/{len(all_player_ids)}")

            player_data = await fetch_player_stats(client, player_id)
            if player_data:
                player_data_list.append(player_data)

            await asyncio.sleep(0.1)  # Rate limiting

        return player_data_list
