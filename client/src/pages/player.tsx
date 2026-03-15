import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { ArrowLeft, Calendar, Ruler, Weight, Hand, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { HittingTable } from "@/components/HittingTable";
import { PitchingTable } from "@/components/PitchingTable";
import { StatsChart } from "@/components/StatsChart";
import { ThemeToggle } from "@/components/ThemeToggle";
import { PerplexityAttribution } from "@/components/PerplexityAttribution";
import { getPlayerHeadshotUrl, getTeamLogoUrl, getPositionColor } from "@/lib/mlb";
import type { PlayerDetail } from "@shared/schema";

export default function PlayerPage() {
  const [, params] = useRoute("/player/:id");
  const playerId = params?.id;

  const { data, isLoading, error } = useQuery<PlayerDetail>({
    queryKey: ["/api/players", playerId],
    enabled: !!playerId,
    staleTime: 120000,
  });

  const player = data?.info;
  const hasHitting = (data?.stats?.hitting?.length || 0) > 0;
  const hasPitching = (data?.stats?.pitching?.length || 0) > 0;
  const defaultTab = hasHitting ? "hitting" : hasPitching ? "pitching" : "hitting";

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link href="/">
              <Button variant="ghost" size="icon" className="h-8 w-8" data-testid="back-button">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <span className="font-bold text-sm tracking-tight">
              {isLoading ? "Loading..." : player?.fullName || "선수 정보"}
            </span>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-6">
        {isLoading ? (
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <Skeleton className="w-24 h-24 rounded-xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-40" />
              </div>
            </div>
            <Skeleton className="h-[300px] w-full rounded-lg" />
          </div>
        ) : error ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground">선수 정보를 불러오는데 실패했습니다</p>
            <Link href="/">
              <Button variant="outline" className="mt-4" data-testid="go-home-error">
                홈으로 돌아가기
              </Button>
            </Link>
          </div>
        ) : player ? (
          <>
            {/* Player Info Card */}
            <Card className="p-5 mb-6" data-testid="player-info-card">
              <div className="flex items-start gap-4">
                <div className="relative flex-shrink-0">
                  <img
                    src={getPlayerHeadshotUrl(player.id)}
                    alt={player.fullName}
                    className="w-24 h-24 rounded-xl object-cover bg-muted"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://img.mlbstatic.com/mlb-photos/image/upload/d_people:generic:headshot:67:current.png/w_213,q_auto:best/v1/people/0/headshot/67/current`;
                    }}
                  />
                  {player.currentTeam?.id && (
                    <img
                      src={getTeamLogoUrl(player.currentTeam.id)}
                      alt=""
                      className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-white dark:bg-card border-2 border-background"
                      loading="lazy"
                    />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="text-xl font-bold tracking-tight" data-testid="player-name">
                      {player.fullName}
                    </h1>
                    {player.primaryNumber && (
                      <span className="text-lg font-mono text-muted-foreground">
                        #{player.primaryNumber}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    {player.currentTeam?.name && (
                      <span className="text-sm text-muted-foreground">
                        {player.currentTeam.name}
                      </span>
                    )}
                    {player.primaryPosition?.abbreviation && (
                      <Badge
                        variant="outline"
                        className={`text-[10px] ${getPositionColor(player.primaryPosition?.type)}`}
                      >
                        {player.primaryPosition.name || player.primaryPosition.abbreviation}
                      </Badge>
                    )}
                    {player.active === false && (
                      <Badge variant="outline" className="text-[10px] opacity-60">
                        은퇴
                      </Badge>
                    )}
                  </div>

                  {/* Player Details Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1.5 mt-3 text-xs text-muted-foreground">
                    {player.batSide?.description && (
                      <div className="flex items-center gap-1.5">
                        <Hand className="h-3 w-3 flex-shrink-0" />
                        <span>타석: {player.batSide.description === "Left" ? "좌타" : player.batSide.description === "Right" ? "우타" : "스위치"}</span>
                      </div>
                    )}
                    {player.pitchHand?.description && (
                      <div className="flex items-center gap-1.5">
                        <Hand className="h-3 w-3 flex-shrink-0" />
                        <span>투구: {player.pitchHand.description === "Left" ? "좌투" : "우투"}</span>
                      </div>
                    )}
                    {player.height && (
                      <div className="flex items-center gap-1.5">
                        <Ruler className="h-3 w-3 flex-shrink-0" />
                        <span>{player.height}</span>
                      </div>
                    )}
                    {player.weight && (
                      <div className="flex items-center gap-1.5">
                        <Weight className="h-3 w-3 flex-shrink-0" />
                        <span>{player.weight} lbs</span>
                      </div>
                    )}
                    {player.birthDate && (
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-3 w-3 flex-shrink-0" />
                        <span>{player.birthDate}{player.currentAge ? ` (${player.currentAge}세)` : ""}</span>
                      </div>
                    )}
                    {player.birthCountry && (
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-3 w-3 flex-shrink-0" />
                        <span>{player.birthCity ? `${player.birthCity}, ` : ""}{player.birthCountry}</span>
                      </div>
                    )}
                    {player.mlbDebutDate && (
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-3 w-3 flex-shrink-0" />
                        <span>데뷔: {player.mlbDebutDate}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Card>

            {/* Stats Tabs */}
            {(hasHitting || hasPitching) ? (
              <Tabs defaultValue={defaultTab} className="w-full">
                <TabsList className="mb-4">
                  {hasHitting && (
                    <TabsTrigger value="hitting" data-testid="tab-hitting">
                      타격 기록
                    </TabsTrigger>
                  )}
                  {hasPitching && (
                    <TabsTrigger value="pitching" data-testid="tab-pitching">
                      투구 기록
                    </TabsTrigger>
                  )}
                </TabsList>

                {hasHitting && (
                  <TabsContent value="hitting" className="space-y-6">
                    <Card className="p-4 overflow-hidden">
                      <h3 className="text-sm font-semibold mb-3">시즌별 주요 기록</h3>
                      <StatsChart splits={data!.stats.hitting} type="hitting" />
                    </Card>
                    <Card className="overflow-hidden">
                      <div className="p-4 pb-2">
                        <h3 className="text-sm font-semibold">시즌별 타격 기록</h3>
                      </div>
                      <HittingTable splits={data!.stats.hitting} />
                    </Card>
                  </TabsContent>
                )}

                {hasPitching && (
                  <TabsContent value="pitching" className="space-y-6">
                    <Card className="p-4 overflow-hidden">
                      <h3 className="text-sm font-semibold mb-3">시즌별 주요 기록</h3>
                      <StatsChart splits={data!.stats.pitching} type="pitching" />
                    </Card>
                    <Card className="overflow-hidden">
                      <div className="p-4 pb-2">
                        <h3 className="text-sm font-semibold">시즌별 투구 기록</h3>
                      </div>
                      <PitchingTable splits={data!.stats.pitching} />
                    </Card>
                  </TabsContent>
                )}
              </Tabs>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <p className="text-sm">등록된 MLB 시즌 기록이 없습니다</p>
              </div>
            )}
          </>
        ) : null}
      </main>

      <footer className="border-t py-4 mt-auto">
        <div className="max-w-5xl mx-auto px-4 flex items-center justify-between">
          <p className="text-[10px] text-muted-foreground">
            Data provided by MLB Stats API
          </p>
          <PerplexityAttribution />
        </div>
      </footer>
    </div>
  );
}
