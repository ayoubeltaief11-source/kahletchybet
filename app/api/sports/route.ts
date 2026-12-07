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

      const smEndpoint = scope === "live" ? "/livescores" : "/fixtures";
      const smParams: Record<string, string> = { include: "participants;league;scores" };
      if (scope === "upcoming") {
        smParams.start_date = new Date().toISOString().slice(0, 10);
        smParams.end_date = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
      } else if (scope === "finished") {
        smParams.start_date = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);
        smParams.end_date = new Date().toISOString().slice(0, 10);
      } else if (scope === "all") {
        smParams.start_date = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);
        smParams.end_date = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
      }
      const sm = await sportmonks(smEndpoint, smParams);
      if (sm.configured && sm.ok && (sm.data ?? []).length > 0) {
        let fixtures: any[] = sm.data.map((f: any) => {
          const home = f.participants?.find((p: any) => p.meta?.location === "home")?.name ?? "Home";
          const away = f.participants?.find((p: any) => p.meta?.location === "away")?.name ?? "Away";
          return {
            id: "sm-" + f.id, sport: "football", league: f.league?.name ?? "Football", leagueLogo: f.league?.image_path ?? "",
            home, away, homeLogo: f.participants?.[0]?.image_path ?? "", awayLogo: f.participants?.[1]?.image_path ?? "",
            kickoff: f.starting_at ?? new Date().toISOString(),
            state: (() => { const start = new Date(f.starting_at ?? f.date).getTime(); const now = Date.now(); return now < start ? "UPCOMING" : (now > start + 5400000) ? "FINISHED" : "LIVE"; })(),
            minute: f.minute ?? null,
            scoreHome: f.scores?.[0]?.score?.goals ?? null, scoreAway: f.scores?.[1]?.score?.goals ?? null,
            markets: [], provider: "Sportmonks", updated: Date.now()
          };
        });
        // دمج The Odds API للـfootball (soccer_epl)
      const sportKey = "soccer_epl";
      const r = await oddsApi(sportKey);
      if (r.configured && r.ok && (r.events ?? []).length > 0) {
        const oddsFixtures = mapOddsApi(r.events ?? [], "football");
        fixtures = fixtures.map(f => {
          const normalize = (name: string) => name.replace(/\b(FC|CF|SC|AC|RC|US|AS|SS|Hotspur|City|United|Wanderers)\b/gi, '').replace(/\s+/g, ' ').trim();
          const match = oddsFixtures.find(o => normalize(o.home).toLowerCase() === normalize(f.home).toLowerCase() && normalize(o.away).toLowerCase() === normalize(f.away).toLowerCase());
          if (match) return { ...f, markets: [...f.markets, ...match.markets], provider: f.provider + " + The Odds API" };
          return f;
        });
      }
      return ok({ configured: true, source: "Sportmonks + The Odds API", simulated: false, fixtures });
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