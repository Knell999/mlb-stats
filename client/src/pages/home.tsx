import { useState, useEffect, useRef, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, TrendingUp, Users, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { PlayerCard } from "@/components/PlayerCard";
import { ThemeToggle } from "@/components/ThemeToggle";
import { PerplexityAttribution } from "@/components/PerplexityAttribution";
import { Link } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { getTeamLogoUrl } from "@/lib/mlb";

interface Team {
  id: number;
  name: string;
  abbreviation: string;
  teamName: string;
  locationName: string;
  league: string;
  division: string;
}

// Famous players for quick search
const FEATURED_PLAYERS = [
  { name: "Shohei Ohtani", query: "ohtani" },
  { name: "Mike Trout", query: "trout" },
  { name: "Mookie Betts", query: "betts" },
  { name: "Aaron Judge", query: "judge" },
  { name: "Freddie Freeman", query: "freeman" },
  { name: "Ronald Acuña Jr.", query: "acuna" },
];

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout>>();

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
    clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = setTimeout(() => {
      setDebouncedQuery(value.trim());
    }, 400);
  }, []);

  useEffect(() => {
    return () => clearTimeout(debounceTimerRef.current);
  }, []);

  const { data: searchResults, isLoading: searchLoading } = useQuery({
    queryKey: ["/api/players/search", debouncedQuery],
    queryFn: async () => {
      if (!debouncedQuery) return { players: [] };
      const res = await apiRequest("GET", `/api/players/search?q=${encodeURIComponent(debouncedQuery)}`);
      return res.json();
    },
    enabled: debouncedQuery.length >= 2,
    staleTime: 60000,
  });

  const { data: teamsData, isLoading: teamsLoading } = useQuery<{ teams: Team[] }>({
    queryKey: ["/api/teams"],
    staleTime: 300000,
  });

  const handleQuickSearch = (query: string) => {
    setSearchQuery(query);
    setDebouncedQuery(query);
    inputRef.current?.focus();
  };

  const clearSearch = () => {
    setSearchQuery("");
    setDebouncedQuery("");
    inputRef.current?.focus();
  };

  // Group teams by division
  const divisions = teamsData?.teams
    ? teamsData.teams.reduce((acc, team) => {
        const key = team.division;
        if (!acc[key]) acc[key] = [];
        acc[key].push(team);
        return acc;
      }, {} as Record<string, Team[]>)
    : {};

  const divisionOrder = [
    "American League East",
    "American League Central",
    "American League West",
    "National League East",
    "National League Central",
    "National League West",
  ];

  const isSearchActive = debouncedQuery.length >= 2;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer" data-testid="logo">
              <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
                <circle cx="16" cy="16" r="14" fill="hsl(var(--primary))" />
                <path d="M8 16 C8 10, 16 6, 24 16 C24 22, 16 26, 8 16Z" fill="white" opacity="0.9" />
                <path d="M12 11 L16 16 L12 21" stroke="hsl(var(--primary))" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                <path d="M20 11 L16 16 L20 21" stroke="hsl(var(--primary))" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
              <span className="font-bold text-sm tracking-tight">MLB Stats</span>
            </div>
          </Link>
          <ThemeToggle />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-6">
        {/* Search Section */}
        <section className="mb-8">
          <h1 className="text-xl font-bold mb-1 tracking-tight">선수 기록 조회</h1>
          <p className="text-sm text-muted-foreground mb-4">
            MLB 선수 이름을 검색하여 시즌별 기록을 확인하세요
          </p>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              ref={inputRef}
              type="search"
              placeholder="선수 이름 검색 (예: Ohtani, Judge, Freeman...)"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-9 pr-9 h-11"
              data-testid="search-input"
            />
            {searchQuery && (
              <button
                onClick={clearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                data-testid="clear-search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Quick search chips */}
          {!isSearchActive && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              <span className="text-xs text-muted-foreground flex items-center gap-1 mr-1">
                <TrendingUp className="h-3 w-3" />
                인기 선수:
              </span>
              {FEATURED_PLAYERS.map((p) => (
                <button
                  key={p.query}
                  onClick={() => handleQuickSearch(p.query)}
                  className="text-xs px-2.5 py-1 rounded-full bg-muted hover:bg-accent transition-colors cursor-pointer"
                  data-testid={`quick-search-${p.query}`}
                >
                  {p.name}
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Search Results */}
        {isSearchActive && (
          <section className="mb-8">
            <div className="flex items-center gap-2 mb-3">
              <h2 className="text-sm font-semibold">검색 결과</h2>
              {searchResults?.players && (
                <Badge variant="secondary" className="text-[10px]">
                  {searchResults.players.length}명
                </Badge>
              )}
            </div>

            {searchLoading ? (
              <div className="space-y-2">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-center gap-3 p-3">
                    <Skeleton className="w-12 h-12 rounded-full" />
                    <div className="flex-1">
                      <Skeleton className="h-4 w-40 mb-1" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </div>
                ))}
              </div>
            ) : searchResults?.players?.length > 0 ? (
              <Card className="divide-y divide-border">
                {searchResults.players.map((player: any) => (
                  <PlayerCard key={player.id} player={player} />
                ))}
              </Card>
            ) : debouncedQuery.length >= 2 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Search className="h-8 w-8 mx-auto mb-2 opacity-40" />
                <p className="text-sm">"{debouncedQuery}"에 대한 검색 결과가 없습니다</p>
                <p className="text-xs mt-1">영문 이름으로 검색해 보세요</p>
              </div>
            ) : null}
          </section>
        )}

        {/* Teams Section (shown when not searching) */}
        {!isSearchActive && (
          <section>
            <div className="flex items-center gap-2 mb-4">
              <Users className="h-4 w-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold">MLB 팀</h2>
            </div>

            {teamsLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {[...Array(6)].map((_, i) => (
                  <Skeleton key={i} className="h-16 rounded-lg" />
                ))}
              </div>
            ) : (
              <div className="space-y-6">
                {divisionOrder.map((divName) => {
                  const teams = divisions[divName];
                  if (!teams) return null;
                  const isAL = divName.startsWith("American");
                  return (
                    <div key={divName}>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant={isAL ? "default" : "secondary"} className="text-[10px]">
                          {isAL ? "AL" : "NL"}
                        </Badge>
                        <h3 className="text-xs font-medium text-muted-foreground">
                          {divName.replace("American League ", "").replace("National League ", "")}
                        </h3>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                        {teams.map((team) => (
                          <Link key={team.id} href={`/team/${team.id}`}>
                            <Card
                              className="p-3 flex items-center gap-2.5 hover:bg-accent/50 transition-colors cursor-pointer group"
                              data-testid={`team-card-${team.id}`}
                            >
                              <img
                                src={getTeamLogoUrl(team.id)}
                                alt={team.name}
                                className="w-8 h-8 flex-shrink-0"
                                loading="lazy"
                              />
                              <div className="min-w-0">
                                <div className="text-xs font-semibold truncate group-hover:text-primary transition-colors">
                                  {team.teamName}
                                </div>
                                <div className="text-[10px] text-muted-foreground truncate">
                                  {team.locationName}
                                </div>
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
          </section>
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
