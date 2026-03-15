import { z } from "zod";

// MLB API response types (no database needed - pure API proxy)

export const playerSearchResultSchema = z.object({
  id: z.number(),
  fullName: z.string(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  primaryNumber: z.string().optional(),
  birthDate: z.string().optional(),
  currentAge: z.number().optional(),
  birthCity: z.string().optional(),
  birthCountry: z.string().optional(),
  height: z.string().optional(),
  weight: z.number().optional(),
  active: z.boolean().optional(),
  primaryPosition: z.object({
    name: z.string().optional(),
    abbreviation: z.string().optional(),
  }).optional(),
  batSide: z.object({
    description: z.string().optional(),
  }).optional(),
  pitchHand: z.object({
    description: z.string().optional(),
  }).optional(),
  mlbDebutDate: z.string().optional(),
  nickName: z.string().optional().nullable(),
  currentTeam: z.object({
    id: z.number().optional(),
    name: z.string().optional(),
  }).optional(),
});

export type PlayerSearchResult = z.infer<typeof playerSearchResultSchema>;

export const hittingStatSchema = z.object({
  gamesPlayed: z.number().optional(),
  runs: z.number().optional(),
  doubles: z.number().optional(),
  triples: z.number().optional(),
  homeRuns: z.number().optional(),
  strikeOuts: z.number().optional(),
  baseOnBalls: z.number().optional(),
  hits: z.number().optional(),
  avg: z.string().optional(),
  atBats: z.number().optional(),
  obp: z.string().optional(),
  slg: z.string().optional(),
  ops: z.string().optional(),
  stolenBases: z.number().optional(),
  caughtStealing: z.number().optional(),
  plateAppearances: z.number().optional(),
  rbi: z.number().optional(),
  totalBases: z.number().optional(),
  hitByPitch: z.number().optional(),
  sacFlies: z.number().optional(),
  babip: z.string().optional(),
});

export type HittingStat = z.infer<typeof hittingStatSchema>;

export const pitchingStatSchema = z.object({
  gamesPlayed: z.number().optional(),
  gamesStarted: z.number().optional(),
  era: z.string().optional(),
  inningsPitched: z.string().optional(),
  wins: z.number().optional(),
  losses: z.number().optional(),
  saves: z.number().optional(),
  holds: z.number().optional(),
  strikeOuts: z.number().optional(),
  baseOnBalls: z.number().optional(),
  hits: z.number().optional(),
  homeRuns: z.number().optional(),
  whip: z.string().optional(),
  earnedRuns: z.number().optional(),
  runs: z.number().optional(),
  strikeoutWalkRatio: z.string().optional(),
  strikeoutsPer9Inn: z.string().optional(),
  walksPer9Inn: z.string().optional(),
  hitsPer9Inn: z.string().optional(),
  battersFaced: z.number().optional(),
  completeGames: z.number().optional(),
  shutouts: z.number().optional(),
  wildPitches: z.number().optional(),
  winPercentage: z.string().optional(),
});

export type PitchingStat = z.infer<typeof pitchingStatSchema>;

export interface SeasonSplit {
  season: string;
  stat: HittingStat | PitchingStat;
  team?: {
    id: number;
    name: string;
  };
  league?: {
    name: string;
  };
  sport?: {
    abbreviation: string;
  };
  gameType?: string;
}

export interface PlayerStats {
  hitting: SeasonSplit[];
  pitching: SeasonSplit[];
}

export interface PlayerDetail {
  info: PlayerSearchResult;
  stats: PlayerStats;
}
