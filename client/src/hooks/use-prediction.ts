import { useQuery } from "@tanstack/react-query";

export interface ModelContributions {
  marcel: number;
  ridge: number;
  xgboost: number;
}

export interface PredictedStats {
  season: string;
  age: number;
  stats: Record<string, number | string>;
  confidence: "high" | "medium" | "low";
  confidence_factors: string[];
  model_contributions: ModelContributions;
}

export interface AgingCurve {
  peak_age: number;
  current_multiplier: number;
  next_season_multiplier: number;
  description: string;
}

export interface PredictionResponse {
  player_id: number;
  player_name: string;
  type: "hitting" | "pitching";
  current_age: number;
  predictions: PredictedStats[];
  aging_curve: AgingCurve;
}

export function usePrediction(playerId: string | undefined, type?: "hitting" | "pitching") {
  return useQuery<PredictionResponse>({
    queryKey: ["/api/players", playerId, "predictions", type],
    enabled: !!playerId,
    staleTime: 300000, // 5분
    retry: 1,
  });
}
