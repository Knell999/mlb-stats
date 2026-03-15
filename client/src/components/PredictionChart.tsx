import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import type { SeasonSplit, HittingStat, PitchingStat } from "@shared/schema";
import type { PredictedStats } from "@/hooks/use-prediction";

interface PredictionChartProps {
  historicalSplits: SeasonSplit[];
  predictions: PredictedStats[];
  type: "hitting" | "pitching";
}

export function PredictionChart({ historicalSplits, predictions, type }: PredictionChartProps) {
  if (!historicalSplits.length && !predictions.length) return null;

  // 과거 데이터 변환
  const historicalData = historicalSplits.map((s) => {
    const stat = s.stat as HittingStat | PitchingStat;
    if (type === "hitting") {
      const hittingStat = stat as HittingStat;
      return {
        season: s.season,
        HR: hittingStat.homeRuns || 0,
        RBI: hittingStat.rbi || 0,
        isPrediction: false,
      };
    } else {
      const pitchingStat = stat as PitchingStat;
      return {
        season: s.season,
        W: pitchingStat.wins || 0,
        SO: pitchingStat.strikeOuts || 0,
        ERA: parseFloat(pitchingStat.era || "0"),
        isPrediction: false,
      };
    }
  });

  // 예측 데이터 변환
  const predictionData = predictions.map((p) => {
    if (type === "hitting") {
      return {
        season: p.season,
        HR: Math.round(Number(p.stats.homeRuns) || 0),
        RBI: Math.round(Number(p.stats.rbi) || 0),
        isPrediction: true,
      };
    } else {
      return {
        season: p.season,
        W: Math.round(Number(p.stats.wins) || 0),
        SO: Math.round(Number(p.stats.strikeOuts) || 0),
        ERA: parseFloat(String(p.stats.era) || "0"),
        isPrediction: true,
      };
    }
  });

  // 통합 데이터
  const chartData = [...historicalData, ...predictionData];

  if (type === "hitting") {
    return (
      <div className="w-full h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
            <XAxis
              dataKey="season"
              tick={{ fontSize: 11 }}
              tickFormatter={(value) => {
                const item = chartData.find((d) => d.season === value);
                return item?.isPrediction ? `${value}*` : value;
              }}
            />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "6px",
                fontSize: "12px",
              }}
              labelFormatter={(label) => {
                const item = chartData.find((d) => d.season === label);
                return item?.isPrediction ? `${label} (예측)` : label;
              }}
            />
            <Legend wrapperStyle={{ fontSize: "12px" }} />
            <Bar
              dataKey="HR"
              fill="hsl(0, 72%, 51%)"
              radius={[2, 2, 0, 0]}
              opacity={(entry) => (entry.isPrediction ? 0.5 : 1)}
            />
            <Bar
              dataKey="RBI"
              fill="hsl(222, 47%, 35%)"
              radius={[2, 2, 0, 0]}
              opacity={(entry) => (entry.isPrediction ? 0.5 : 1)}
            />
          </BarChart>
        </ResponsiveContainer>
        <p className="text-xs text-muted-foreground text-center mt-2">
          * 표시는 ML 예측 데이터 (반투명)
        </p>
      </div>
    );
  }

  // Pitching chart
  return (
    <div className="w-full h-[280px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
          <XAxis
            dataKey="season"
            tick={{ fontSize: 11 }}
            tickFormatter={(value) => {
              const item = chartData.find((d) => d.season === value);
              return item?.isPrediction ? `${value}*` : value;
            }}
          />
          <YAxis tick={{ fontSize: 11 }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "6px",
              fontSize: "12px",
            }}
            labelFormatter={(label) => {
              const item = chartData.find((d) => d.season === label);
              return item?.isPrediction ? `${label} (예측)` : label;
            }}
          />
          <Legend wrapperStyle={{ fontSize: "12px" }} />
          <Bar
            dataKey="W"
            fill="hsl(173, 58%, 39%)"
            radius={[2, 2, 0, 0]}
            opacity={(entry) => (entry.isPrediction ? 0.5 : 1)}
          />
          <Bar
            dataKey="SO"
            fill="hsl(0, 72%, 51%)"
            radius={[2, 2, 0, 0]}
            opacity={(entry) => (entry.isPrediction ? 0.5 : 1)}
          />
        </BarChart>
      </ResponsiveContainer>
      <p className="text-xs text-muted-foreground text-center mt-2">
        * 표시는 ML 예측 데이터 (반투명)
      </p>
    </div>
  );
}
