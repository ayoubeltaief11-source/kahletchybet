import { apiFootball, mapApiFootball, mapApiFootballOdds, oddsApi, mapOddsApi, sportmonks } from "@/lib/providers";
import { ok, logErr } from "@/lib/guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const sport = (u.searchParams.get("sport") || "football").replace(/[^a-z]/g, "");
  const scope = u.searchParams.get("scope") || "all";

  try {
    if (sport === "football") {
      const params: Record<string, string> =
        scope === "live" ? { live: "all" } : scope === "upcoming" ? { next: "20" }
        : scope === "finished" ? { last: "20" } : { date: new Date().toISOString().slice(0, 10) };
      
      const base = await apiFootball("/fixtures", params);
      if (base.configured && base.ok && (base.response ?? []).length > 0) {
        let oddsMap = new Map<number, any[]>();
        const ids = base.response.slice(0, 10).map((f: any) => f.fixture?.id).filter(Boolean);
        if (ids.length && scope !== "finished") {
          for (const fid of ids) {
            const o = await apiFootball("/odds", { fixture: String(fid) });
            if (o.configured && o.ok) {
              const m = mapApiFootballOdds(o.response ?? []);
              m.forEach((v, k) => oddsMap.set(k, v));
            }
          }
        }
        let fixtures = mapApiFootball(base.response, oddsMap as any);
        return ok({ configured: true, source: "API-Football", simulated: false, remaining: base.remaining ?? null, fixtures });
      }

      const smEndpoint = scope === "finished" ? "/results" : scope === "upcoming" ? "/fixtures" : "/livescores";
      const smParams: Record<string, string> = { include: "participants;league;scores" };
      if (scope === "upcoming" || scope === "finished") {
        smParams.include = scope === "upcoming" ? "participants;league" : "participants;league;scores";
        smParams.date = new Date().toISOString().slice(0, 10);
      }
      const sm = await sportmonks(smEndpoint, smParams);
      if (sm.configured && sm.ok && (sm.data ?? []).length > 0) {
        const fixtures = sm.data.map((f: any) => {
          const home = f.participants?.find((p: any) => p.meta?.location === "home")?.name ?? "Home";
          const away = f.participants?.find((p: any) => p.meta?.location === "away")?.name ?? "Away";
          return {
            id: "sm-" + f.id, sport: "football", league: f.league?.name ?? "Football", leagueLogo: f.league?.image_path ?? "",
            home, away, homeLogo: f.participants?.[0]?.image_path ?? "", awayLogo: f.participants?.[1]?.image_path ?? "",
            kickoff: f.starting_at ?? new Date().toISOString(), state: "LIVE" as const, minute: f.minute ?? null,
            scoreHome: f.scores?.[0]?.score?.goals ?? 0, scoreAway: f.scores?.[1]?.score?.goals ?? 0,
            markets: [], provider: "Sportmonks", updated: Date.now()
          };
        });
        return ok({ configured: true, source: "Sportmonks", simulated: false, fixtures });
      }

      return ok({ configured: true, source: "none", simulated: false, fixtures: [], message: "No data available from providers." });
    }

    const sportKey = sport === "football" ? "soccer_epl" : sport;
    const r = await oddsApi(sportKey);
    if (r.configured && r.ok) {
      let fixtures = mapOddsApi(r.events ?? [], sport);
      if (scope === "live") fixtures = fixtures.filter(f => f.state === "LIVE");
      if (scope === "upcoming") fixtures = fixtures.filter(f => f.state === "UPCOMING");
      if (scope === "finished") fixtures = fixtures.filter(f => f.state === "FINISHED");
      if (fixtures.length > 0) {
        return ok({ configured: true, source: "The Odds API", simulated: false, remaining: r.remaining ?? null, fixtures });
      }
    }
    return ok({ configured: true, source: "none", simulated: false, fixtures: [], message: "No data available from providers." });
  } catch (e) {
    logErr("sports", e);
    return ok({ configured: true, source: "none", simulated: false, fixtures: [], message: "No data available from providers." });
  }
}