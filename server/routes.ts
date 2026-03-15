import type { Express } from "express";
import { createServer, type Server } from "http";

const MLB_API_BASE = "https://statsapi.mlb.com/api/v1";

async function fetchMLB(endpoint: string) {
  const res = await fetch(`${MLB_API_BASE}${endpoint}`);
  if (!res.ok) {
    throw new Error(`MLB API error: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Search players by name
  app.get("/api/players/search", async (req, res) => {
    try {
      const { q } = req.query;
      if (!q || typeof q !== "string") {
        return res.status(400).json({ error: "Query parameter 'q' is required" });
      }

      const data = await fetchMLB(`/people/search?names=${encodeURIComponent(q)}&sportIds=1&hydrate=currentTeam`);
      const people = data.people || [];
      
      // Filter to MLB active/inactive players only, limit results
      const results = people.slice(0, 20);
      
      res.json({ players: results });
    } catch (error: any) {
      console.error("Search error:", error.message);
      res.status(500).json({ error: "Failed to search players" });
    }
  });

  // Get player detail + stats
  app.get("/api/players/:id", async (req, res) => {
    try {
      const { id } = req.params;
      
      // Fetch player info
      const playerData = await fetchMLB(`/people/${id}?hydrate=currentTeam`);
      const player = playerData.people?.[0];
      
      if (!player) {
        return res.status(404).json({ error: "Player not found" });
      }

      // Fetch hitting and pitching stats in parallel
      const [hittingData, pitchingData] = await Promise.all([
        fetchMLB(`/people/${id}/stats?stats=yearByYear&group=hitting`).catch(() => ({ stats: [] })),
        fetchMLB(`/people/${id}/stats?stats=yearByYear&group=pitching`).catch(() => ({ stats: [] })),
      ]);

      // Extract MLB-only season splits (regular season)
      const hittingSplits = (hittingData.stats?.[0]?.splits || []).filter(
        (s: any) => s.sport?.abbreviation === "MLB" && s.gameType === "R"
      );
      const pitchingSplits = (pitchingData.stats?.[0]?.splits || []).filter(
        (s: any) => s.sport?.abbreviation === "MLB" && s.gameType === "R"
      );

      res.json({
        info: player,
        stats: {
          hitting: hittingSplits,
          pitching: pitchingSplits,
        },
      });
    } catch (error: any) {
      console.error("Player detail error:", error.message);
      res.status(500).json({ error: "Failed to fetch player details" });
    }
  });

  // Get team roster (for browsing)
  app.get("/api/teams", async (_req, res) => {
    try {
      const data = await fetchMLB("/teams?sportIds=1&season=2025&activeStatus=Y");
      const teams = (data.teams || []).map((t: any) => ({
        id: t.id,
        name: t.name,
        abbreviation: t.abbreviation,
        teamName: t.teamName,
        locationName: t.locationName,
        league: t.league?.name,
        division: t.division?.name,
      }));
      res.json({ teams });
    } catch (error: any) {
      console.error("Teams error:", error.message);
      res.status(500).json({ error: "Failed to fetch teams" });
    }
  });

  // Get team roster
  app.get("/api/teams/:id/roster", async (req, res) => {
    try {
      const { id } = req.params;
      const { season } = req.query;
      const yr = season || "2025";
      const data = await fetchMLB(`/teams/${id}/roster?rosterType=fullSeason&season=${yr}`);
      const roster = (data.roster || []).map((r: any) => ({
        id: r.person?.id,
        fullName: r.person?.fullName,
        jerseyNumber: r.jerseyNumber,
        position: r.position?.abbreviation,
        positionName: r.position?.name,
        positionType: r.position?.type,
        status: r.status?.description,
      }));
      res.json({ roster });
    } catch (error: any) {
      console.error("Roster error:", error.message);
      res.status(500).json({ error: "Failed to fetch roster" });
    }
  });

  return httpServer;
}
