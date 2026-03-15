import { formatStatValue } from "@/lib/mlb";
import type { SeasonSplit, PitchingStat } from "@shared/schema";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface PitchingTableProps {
  splits: SeasonSplit[];
}

export function PitchingTable({ splits }: PitchingTableProps) {
  if (!splits.length) {
    return (
      <div className="text-center py-8 text-muted-foreground text-sm">
        투구 기록이 없습니다
      </div>
    );
  }

  const sorted = [...splits].reverse();

  return (
    <div className="overflow-x-auto" data-testid="pitching-table">
      <Table>
        <TableHeader>
          <TableRow className="text-xs">
            <TableHead className="sticky left-0 bg-card z-10 min-w-[60px]">시즌</TableHead>
            <TableHead className="min-w-[100px]">팀</TableHead>
            <TableHead className="text-right w-[40px]">W</TableHead>
            <TableHead className="text-right w-[40px]">L</TableHead>
            <TableHead className="text-right w-[55px] font-semibold">ERA</TableHead>
            <TableHead className="text-right w-[45px]">G</TableHead>
            <TableHead className="text-right w-[45px]">GS</TableHead>
            <TableHead className="text-right w-[50px]">IP</TableHead>
            <TableHead className="text-right w-[45px]">H</TableHead>
            <TableHead className="text-right w-[45px]">R</TableHead>
            <TableHead className="text-right w-[45px]">ER</TableHead>
            <TableHead className="text-right w-[45px]">HR</TableHead>
            <TableHead className="text-right w-[45px]">BB</TableHead>
            <TableHead className="text-right w-[45px]">SO</TableHead>
            <TableHead className="text-right w-[55px] font-semibold">WHIP</TableHead>
            <TableHead className="text-right w-[45px]">SV</TableHead>
            <TableHead className="text-right w-[50px]">K/9</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sorted.map((split, idx) => {
            const s = split.stat as PitchingStat;
            return (
              <TableRow key={`${split.season}-${idx}`} className="text-xs font-mono">
                <TableCell className="sticky left-0 bg-card z-10 font-semibold font-sans">
                  {split.season}
                </TableCell>
                <TableCell className="font-sans text-muted-foreground truncate max-w-[120px]">
                  {split.team?.name || "-"}
                </TableCell>
                <TableCell className="text-right">{formatStatValue(s.wins)}</TableCell>
                <TableCell className="text-right">{formatStatValue(s.losses)}</TableCell>
                <TableCell className="text-right font-semibold text-primary">{formatStatValue(s.era)}</TableCell>
                <TableCell className="text-right">{formatStatValue(s.gamesPlayed)}</TableCell>
                <TableCell className="text-right">{formatStatValue(s.gamesStarted)}</TableCell>
                <TableCell className="text-right">{formatStatValue(s.inningsPitched)}</TableCell>
                <TableCell className="text-right">{formatStatValue(s.hits)}</TableCell>
                <TableCell className="text-right">{formatStatValue(s.runs)}</TableCell>
                <TableCell className="text-right">{formatStatValue(s.earnedRuns)}</TableCell>
                <TableCell className="text-right">{formatStatValue(s.homeRuns)}</TableCell>
                <TableCell className="text-right">{formatStatValue(s.baseOnBalls)}</TableCell>
                <TableCell className="text-right font-semibold">{formatStatValue(s.strikeOuts)}</TableCell>
                <TableCell className="text-right font-semibold">{formatStatValue(s.whip)}</TableCell>
                <TableCell className="text-right">{formatStatValue(s.saves)}</TableCell>
                <TableCell className="text-right">{formatStatValue(s.strikeoutsPer9Inn)}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
