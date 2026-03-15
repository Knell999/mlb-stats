import { formatAvg, formatStatValue } from "@/lib/mlb";
import type { SeasonSplit, HittingStat } from "@shared/schema";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface HittingTableProps {
  splits: SeasonSplit[];
}

export function HittingTable({ splits }: HittingTableProps) {
  if (!splits.length) {
    return (
      <div className="text-center py-8 text-muted-foreground text-sm">
        타격 기록이 없습니다
      </div>
    );
  }

  // Reverse to show newest first
  const sorted = [...splits].reverse();

  return (
    <div className="overflow-x-auto" data-testid="hitting-table">
      <Table>
        <TableHeader>
          <TableRow className="text-xs">
            <TableHead className="sticky left-0 bg-card z-10 min-w-[60px]">시즌</TableHead>
            <TableHead className="min-w-[100px]">팀</TableHead>
            <TableHead className="text-right w-[45px]">G</TableHead>
            <TableHead className="text-right w-[45px]">AB</TableHead>
            <TableHead className="text-right w-[45px]">H</TableHead>
            <TableHead className="text-right w-[45px]">2B</TableHead>
            <TableHead className="text-right w-[45px]">3B</TableHead>
            <TableHead className="text-right w-[45px]">HR</TableHead>
            <TableHead className="text-right w-[45px]">RBI</TableHead>
            <TableHead className="text-right w-[45px]">R</TableHead>
            <TableHead className="text-right w-[45px]">BB</TableHead>
            <TableHead className="text-right w-[45px]">SO</TableHead>
            <TableHead className="text-right w-[45px]">SB</TableHead>
            <TableHead className="text-right w-[55px] font-semibold">AVG</TableHead>
            <TableHead className="text-right w-[55px] font-semibold">OBP</TableHead>
            <TableHead className="text-right w-[55px] font-semibold">SLG</TableHead>
            <TableHead className="text-right w-[55px] font-semibold">OPS</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sorted.map((split, idx) => {
            const s = split.stat as HittingStat;
            return (
              <TableRow key={`${split.season}-${idx}`} className="text-xs font-mono">
                <TableCell className="sticky left-0 bg-card z-10 font-semibold font-sans">
                  {split.season}
                </TableCell>
                <TableCell className="font-sans text-muted-foreground truncate max-w-[120px]">
                  {split.team?.name || "-"}
                </TableCell>
                <TableCell className="text-right">{formatStatValue(s.gamesPlayed)}</TableCell>
                <TableCell className="text-right">{formatStatValue(s.atBats)}</TableCell>
                <TableCell className="text-right">{formatStatValue(s.hits)}</TableCell>
                <TableCell className="text-right">{formatStatValue(s.doubles)}</TableCell>
                <TableCell className="text-right">{formatStatValue(s.triples)}</TableCell>
                <TableCell className="text-right font-semibold">{formatStatValue(s.homeRuns)}</TableCell>
                <TableCell className="text-right">{formatStatValue(s.rbi)}</TableCell>
                <TableCell className="text-right">{formatStatValue(s.runs)}</TableCell>
                <TableCell className="text-right">{formatStatValue(s.baseOnBalls)}</TableCell>
                <TableCell className="text-right">{formatStatValue(s.strikeOuts)}</TableCell>
                <TableCell className="text-right">{formatStatValue(s.stolenBases)}</TableCell>
                <TableCell className="text-right font-semibold">{formatAvg(s.avg)}</TableCell>
                <TableCell className="text-right">{formatAvg(s.obp)}</TableCell>
                <TableCell className="text-right">{formatAvg(s.slg)}</TableCell>
                <TableCell className="text-right font-semibold text-primary">{formatAvg(s.ops)}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
