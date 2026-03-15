import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { ArrowLeft, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeToggle } from "@/components/ThemeToggle";
import { PerplexityAttribution } from "@/components/PerplexityAttribution";
import { getTeamLogoUrl, getPlayerHeadshotUrl, getPositionColor } from "@/lib/mlb";

interface RosterPlayer {
  id: number;
  fullName: string;
  jerseyNumber: string;
  position: string;
  positionName: string;
  positionType: string;
  status: string;
}

interface Team {
  id: number;
  name: string;
  abbreviation: string;
  teamName: string;
  locationName: string;
  league: string;
  division: string;
}

export default function TeamPage() {
  const [, params] = useRoute("/team/:id");
  const teamId = params?.id;

  const { data: teamsData } = useQuery<{ teams: Team[] }>({
    queryKey: ["/api/teams"],
    staleTime: 300000,
  });

  const team = teamsData?.teams?.find((t) => t.id === Number(teamId));

  const { data: rosterData, isLoading } = useQuery<{ roster: RosterPlayer[] }>({
    queryKey: ["/api/teams", teamId, "roster"],
    enabled: !!teamId,
    staleTime: 300000,
  });

  // Group roster by position type
  const grouped = rosterData?.roster
    ? rosterData.roster.reduce((acc, p) => {
        const key = p.positionType || "Other";
        if (!acc[key]) acc[key] = [];
        acc[key].push(p);
        return acc;
      }, {} as Record<string, RosterPlayer[]>)
    : {};

  const positionOrder = ["Pitcher", "Catcher", "Infielder", "Outfielder", "Two-Way Player"];

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link href="/">
              <Button variant="ghost" size="icon" className="h-8 w-8" data-testid="back-button">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            {team && (
              <div className="flex items-center gap-2">
                <img
                  src={getTeamLogoUrl(Number(teamId))}
                  alt=""
                  className="w-6 h-6"
                />
                <span className="font-bold text-sm tracking-tight">{team.name}</span>
              </div>
            )}
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-6">
        {/* Team Header */}
        {team && (
          <div className="flex items-center gap-4 mb-6">
            <img
              src={getTeamLogoUrl(Number(teamId))}
              alt={team.name}
              className="w-16 h-16"
            />
            <div>
              <h1 className="text-xl font-bold tracking-tight" data-testid="team-name">
                {team.name}
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="secondary" className="text-[10px]">
                  {team.league?.includes("American") ? "AL" : "NL"}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {team.division?.replace("American League ", "").replace("National League ", "")}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Roster */}
        <div className="flex items-center gap-2 mb-4">
          <Users className="h-4 w-4 text-muted-foreground" />
          <h2 className="text-sm font-semibold">2025 로스터</h2>
          {rosterData?.roster && (
            <Badge variant="outline" className="text-[10px]">
              {rosterData.roster.length}명
            </Badge>
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {[...Array(20)].map((_, i) => (
              <Skeleton key={i} className="h-16 rounded-lg" />
            ))}
          </div>
        ) : (
          <div className="space-y-6">
            {positionOrder.map((posType) => {
              const players = grouped[posType];
              if (!players?.length) return null;
              return (
                <div key={posType}>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge
                      variant="outline"
                      className={`text-[10px] ${getPositionColor(posType)}`}
                    >
                      {posType === "Pitcher" ? "투수" : posType === "Catcher" ? "포수" : posType === "Infielder" ? "내야수" : posType === "Outfielder" ? "외야수" : "투타겸업"}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {players.length}명
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                    {players.map((p) => (
                      <Link key={p.id} href={`/player/${p.id}`}>
                        <Card
                          className="p-3 flex items-center gap-3 hover:bg-accent/50 transition-colors cursor-pointer group"
                          data-testid={`roster-player-${p.id}`}
                        >
                          <img
                            src={getPlayerHeadshotUrl(p.id)}
                            alt={p.fullName}
                            className="w-10 h-10 rounded-full object-cover bg-muted flex-shrink-0"
                            loading="lazy"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = `https://img.mlbstatic.com/mlb-photos/image/upload/d_people:generic:headshot:67:current.png/w_213,q_auto:best/v1/people/0/headshot/67/current`;
                            }}
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm font-semibold truncate group-hover:text-primary transition-colors">
                                {p.fullName}
                              </span>
                              {p.jerseyNumber && (
                                <span className="text-[10px] font-mono text-muted-foreground">
                                  #{p.jerseyNumber}
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-muted-foreground">
                              {p.positionName}
                            </span>
                          </div>
                        </Card>
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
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
