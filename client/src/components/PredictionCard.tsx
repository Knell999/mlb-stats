import { TrendingUp, TrendingDown, Minus, Activity, Target, Brain } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { PredictedStats, AgingCurve } from "@/hooks/use-prediction";

interface PredictionCardProps {
  prediction: PredictedStats;
  agingCurve: AgingCurve;
  type: "hitting" | "pitching";
}

export function PredictionCard({ prediction, agingCurve, type }: PredictionCardProps) {
  const { season, age, stats, confidence, confidence_factors, model_contributions } = prediction;

  // 신뢰도 색상
  const confidenceBadgeColor = {
    high: "bg-green-500/10 text-green-500 border-green-500/20",
    medium: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
    low: "bg-red-500/10 text-red-500 border-red-500/20",
  }[confidence];

  const confidenceLabel = {
    high: "높음",
    medium: "중간",
    low: "낮음",
  }[confidence];

  // 주요 스탯 (타입별)
  const keyStats = type === "hitting"
    ? [
        { label: "타율", key: "avg", format: (v: any) => v },
        { label: "홈런", key: "homeRuns", format: (v: any) => Math.round(v) },
        { label: "타점", key: "rbi", format: (v: any) => Math.round(v) },
        { label: "OPS", key: "ops", format: (v: any) => v },
      ]
    : [
        { label: "ERA", key: "era", format: (v: any) => v },
        { label: "승", key: "wins", format: (v: any) => Math.round(v) },
        { label: "삼진", key: "strikeOuts", format: (v: any) => Math.round(v) },
        { label: "WHIP", key: "whip", format: (v: any) => v },
      ];

  return (
    <Card className="p-5">
      {/* 헤더 */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold">{season}시즌 예측</h3>
          <p className="text-sm text-muted-foreground">나이: {age}세</p>
        </div>
        <Badge variant="outline" className={confidenceBadgeColor}>
          <Target className="h-3 w-3 mr-1" />
          신뢰도: {confidenceLabel}
        </Badge>
      </div>

      {/* 주요 예측 스탯 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        {keyStats.map(({ label, key, format }) => (
          <div key={key} className="text-center p-3 rounded-lg bg-muted/30">
            <div className="text-xs text-muted-foreground mb-1">{label}</div>
            <div className="text-2xl font-bold">{format(stats[key])}</div>
          </div>
        ))}
      </div>

      {/* 에이징 커브 정보 */}
      <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/20 mb-4">
        <Activity className="h-4 w-4 text-muted-foreground" />
        <div className="flex-1">
          <p className="text-sm font-medium">{agingCurve.description}</p>
          <p className="text-xs text-muted-foreground">
            현재 배수: {agingCurve.current_multiplier.toFixed(2)} → 다음 시즌: {agingCurve.next_season_multiplier.toFixed(2)}
          </p>
        </div>
      </div>

      {/* 모델 기여도 */}
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-2">
          <Brain className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">모델 기여도</span>
        </div>
        <div className="flex gap-2">
          <div className="flex-1 bg-blue-500/20 rounded-full h-2 overflow-hidden">
            <div
              className="bg-blue-500 h-full"
              style={{ width: `${model_contributions.marcel * 100}%` }}
            />
          </div>
          <div className="flex-1 bg-purple-500/20 rounded-full h-2 overflow-hidden">
            <div
              className="bg-purple-500 h-full"
              style={{ width: `${model_contributions.ridge * 100}%` }}
            />
          </div>
          <div className="flex-1 bg-green-500/20 rounded-full h-2 overflow-hidden">
            <div
              className="bg-green-500 h-full"
              style={{ width: `${model_contributions.xgboost * 100}%` }}
            />
          </div>
        </div>
        <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
          <span>Marcel: {(model_contributions.marcel * 100).toFixed(0)}%</span>
          <span>Ridge: {(model_contributions.ridge * 100).toFixed(0)}%</span>
          <span>XGBoost: {(model_contributions.xgboost * 100).toFixed(0)}%</span>
        </div>
      </div>

      {/* 신뢰도 근거 */}
      <div className="border-t pt-3">
        <p className="text-xs font-medium text-muted-foreground mb-2">예측 근거:</p>
        <ul className="text-xs text-muted-foreground space-y-1">
          {confidence_factors.map((factor, idx) => (
            <li key={idx} className="flex items-center gap-2">
              <span className="w-1 h-1 rounded-full bg-muted-foreground" />
              {factor}
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
