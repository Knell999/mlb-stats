import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import type { SeasonSplit, HittingStat, PitchingStat } from "@shared/schema";

interface StatsChartProps {
  splits: SeasonSplit[];
  type: "hitting" | "pitching";
}

export function StatsChart({ splits, type }: StatsChartProps) {
  if (!splits.length) return null;

  if (type === "hitting") {
    const data = splits.map((s) => {
      const stat = s.stat as HittingStat;
      return {
        season: s.season,
        HR: stat.homeRuns || 0,
        RBI: stat.rbi || 0,
        H: stat.hits || 0,
        SB: stat.stolenBases || 0,
      };
    });

    return (
      <div className="w-full h-[280px]" data-testid="hitting-chart">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
            <XAxis dataKey="season" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "6px",
                fontSize: "12px",
              }}
            />
            <Legend wrapperStyle={{ fontSize: "12px" }} />
            <Bar dataKey="HR" fill="hsl(0, 72%, 51%)" radius={[2, 2, 0, 0]} />
            <Bar dataKey="RBI" fill="hsl(222, 47%, 35%)" radius={[2, 2, 0, 0]} />
            <Bar dataKey="SB" fill="hsl(43, 96%, 50%)" radius={[2, 2, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  // Pitching chart
  const data = splits.map((s) => {
    const stat = s.stat as PitchingStat;
    return {
      season: s.season,
      W: stat.wins || 0,
      SO: stat.strikeOuts || 0,
      ERA: parseFloat(stat.era || "0"),
    };
  });

  return (
    <div className="w-full h-[280px]" data-testid="pitching-chart">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
          <XAxis dataKey="season" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "6px",
              fontSize: "12px",
            }}
          />
          <Legend wrapperStyle={{ fontSize: "12px" }} />
          <Bar dataKey="W" fill="hsl(173, 58%, 39%)" radius={[2, 2, 0, 0]} />
          <Bar dataKey="SO" fill="hsl(0, 72%, 51%)" radius={[2, 2, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
