import { Link } from "wouter";
import { getPlayerHeadshotUrl, getTeamLogoUrl, getPositionColor } from "@/lib/mlb";
import { Badge } from "@/components/ui/badge";

interface PlayerCardProps {
  player: {
    id: number;
    fullName: string;
    primaryNumber?: string;
    primaryPosition?: { name?: string; abbreviation?: string; type?: string };
    currentTeam?: { id?: number; name?: string };
    active?: boolean;
    currentAge?: number;
    batSide?: { description?: string };
    pitchHand?: { description?: string };
  };
}

export function PlayerCard({ player }: PlayerCardProps) {
  const posColor = getPositionColor(player.primaryPosition?.type);

  return (
    <Link href={`/player/${player.id}`}>
      <div
        className="group flex items-center gap-3 p-3 rounded-lg border border-transparent hover:border-border hover:bg-card transition-all cursor-pointer"
        data-testid={`player-card-${player.id}`}
      >
        <div className="relative flex-shrink-0">
          <img
            src={getPlayerHeadshotUrl(player.id)}
            alt={player.fullName}
            className="w-12 h-12 rounded-full object-cover bg-muted"
            loading="lazy"
            onError={(e) => {
              (e.target as HTMLImageElement).src = `https://img.mlbstatic.com/mlb-photos/image/upload/d_people:generic:headshot:67:current.png/w_213,q_auto:best/v1/people/0/headshot/67/current`;
            }}
          />
          {player.currentTeam?.id && (
            <img
              src={getTeamLogoUrl(player.currentTeam.id)}
              alt=""
              className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-white dark:bg-card border border-border"
              loading="lazy"
            />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm truncate group-hover:text-primary transition-colors">
              {player.fullName}
            </span>
            {player.primaryNumber && (
              <span className="text-xs text-muted-foreground font-mono">
                #{player.primaryNumber}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            {player.currentTeam?.name && (
              <span className="text-xs text-muted-foreground truncate">
                {player.currentTeam.name}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0">
          {player.primaryPosition?.abbreviation && (
            <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${posColor}`}>
              {player.primaryPosition.abbreviation}
            </Badge>
          )}
          {player.active === false && (
            <Badge variant="outline" className="text-[10px] px-1.5 py-0 opacity-60">
              Retired
            </Badge>
          )}
        </div>
      </div>
    </Link>
  );
}
