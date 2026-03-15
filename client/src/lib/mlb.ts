// MLB helper utilities

export function getPlayerHeadshotUrl(playerId: number): string {
  return `https://img.mlbstatic.com/mlb-photos/image/upload/d_people:generic:headshot:67:current.png/w_213,q_auto:best/v1/people/${playerId}/headshot/67/current`;
}

export function getTeamLogoUrl(teamId: number): string {
  return `https://www.mlbstatic.com/team-logos/${teamId}.svg`;
}

export function formatStatValue(value: string | number | undefined | null, fallback = "-"): string {
  if (value === undefined || value === null || value === "") return fallback;
  return String(value);
}

// Format avg/obp/slg to 3 decimal places
export function formatAvg(value: string | undefined | null): string {
  if (!value) return "-";
  const num = parseFloat(value);
  if (isNaN(num)) return value;
  return num.toFixed(3);
}

export const POSITION_COLORS: Record<string, string> = {
  "Pitcher": "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  "Catcher": "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  "Infielder": "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  "Outfielder": "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  "Two-Way Player": "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
};

export function getPositionColor(posType?: string): string {
  if (!posType) return "bg-muted text-muted-foreground";
  return POSITION_COLORS[posType] || "bg-muted text-muted-foreground";
}
