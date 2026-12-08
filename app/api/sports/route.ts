import { apiFootball, mapApiFootball, mapApiFootballOdds, oddsApi, mapOddsApi, sportmonks } from "@/lib/providers";
import { ok, logErr } from "@/lib/guard";
import { getLive, getByDate } from "@/lib/sports/aggregator";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function deriveState(kickoff: string): "LIVE" | "UPCOMING" | "FINISHED" {
  const start = new Date(kickoff).getTime();
  const now = Date.now();
  if (isNaN(start)) return "UPCOMING";
  if (now < start) return "UPCOMING";
  if (now > start + 5400000) return "FINISHED";
  return "LIVE";
}

function normalizeTeam(name: string): string {
  return name.replace(/\b(FC|CF|SC|AC|RC|US|AS|SS|Hotspur|City|United|Wanderers|Rovers|Athletic|Club)\b/gi, '').replace(/\s+/g, ' ').trim().toLowerCase();
}

export async function GET(req: Request) {
  const u = new URL(req.url);
  const sport = (u.searchParams.get("sport") || "football").replace(/[^a-z]/g, "");
  const scope = u.searchParams.get("scope") || "all";

  try {
    if (sport === "football") {
      const nb = scope === "live" ? await getLive() : await getByDate(new Date().toISOString().slice(0, 10));
      let nf = nb.fixtures;
      if (scope === "live") nf = nf.filter(f => f.state === "LIVE" || f.state === "HT");
      if (scope === "upcoming") nf = nf.filter(f => f.state === "UPCOMING");
      if (scope === "finished") nf = nf.filter(f => f.state === "FINISHED");
      if (nb.available && nf.length) return ok({ configured: true, source: nb.source, simulated: false, stale: nb.stale, lastUpdated: nb.lastUpdated, fixtures: nf });
    }
    if (sport === "football") {
      // API-Football first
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

      // Sportmonks fallback
      const today = new Date().toISOString().slice(0, 10);
      const plus7 = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
      const minus7 = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);

      const smEndpoint =
        scope === "live" ? "/livescores/inplay" :
        scope === "upcoming" ? `/fixtures/between/${today}/${plus7}` :
        scope === "finished" ? `/fixtures/between/${minus7}/${today}` :
        scope === "all" ? `/fixtures/between/${minus7}/${plus7}` :
        `/fixtures/date/${today}`;

      const smParams: Record<string, string> = {
        include: "participants;league;scores"
      };
      const sm = await sportmonks(smEndpoint, smParams);
      if (sm.configured && sm.ok && (sm.data ?? []).length > 0) {
        let fixtures: any[] = sm.data.map((f: any) => {
          const home = f.participants?.find((p: any) => p.meta?.location === "home")?.name ?? "Home";
          const away = f.participants?.find((p: any) => p.meta?.location === "away")?.name ?? "Away";
          const kickoff = f.starting_at || f.date || new Date().toISOString();
          const state = scope === "live" ? "LIVE" : deriveState(kickoff);
          return {
            id: "sm-" + f.id, sport: "football", league: f.league?.name ?? "Football", leagueLogo: f.league?.image_path ?? "",
            home, away, homeLogo: f.participants?.[0]?.image_path ?? "", awayLogo: f.participants?.[1]?.image_path ?? "",
            kickoff, state, minute: f.minute ?? null,
            scoreHome: state === "UPCOMING" ? null : (f.scores?.[0]?.score?.goals ?? null),
            scoreAway: state === "UPCOMING" ? null : (f.scores?.[1]?.score?.goals ?? null),
            markets: [], provider: "Sportmonks", updated: Date.now()
          };
        });

        if (scope === "upcoming") fixtures = fixtures.filter(f => f.state === "UPCOMING" && Date.parse(f.kickoff) > Date.now());
        if (scope === "finished") fixtures = fixtures.filter(f => f.state === "FINISHED");

        // Merge The Odds API prices
        const r = await oddsApi("football");
        if (r.configured && r.ok && (r.events ?? []).length > 0) {
          const oddsFixtures = mapOddsApi(r.events ?? [], "football");
          fixtures = fixtures.map(f => {
            const match = oddsFixtures.find(o => 
              normalizeTeam(o.home) === normalizeTeam(f.home) && 
              normalizeTeam(o.away) === normalizeTeam(f.away)
            );
            if (match) return { ...f, markets: [...f.markets, ...match.markets], provider: f.provider + " + The Odds API" };
            return f;
          });
        }

        return ok({ configured: true, source: "Sportmonks + The Odds API", simulated: false, fixtures });
      }

      return ok({ configured: true, source: "none", simulated: false, fixtures: [], message: "No data available from providers." });
    }

    // Non-football sports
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
