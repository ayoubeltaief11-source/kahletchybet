const fs = require("fs");

// ============ route.ts — إعادة كتابة كاملة ============
const routeContent = `import { apiFootball, mapApiFootball, mapApiFootballOdds, oddsApi, mapOddsApi, sportmonks } from "@/lib/providers";
import { ok, logErr } from "@/lib/guard";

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
  return name.replace(/\\b(FC|CF|SC|AC|RC|US|AS|SS|Hotspur|City|United|Wanderers|Rovers|Athletic|Club)\\b/gi, '').replace(/\\s+/g, ' ').trim().toLowerCase();
}

export async function GET(req: Request) {
  const u = new URL(req.url);
  const sport = (u.searchParams.get("sport") || "football").replace(/[^a-z]/g, "");
  const scope = u.searchParams.get("scope") || "all";

  try {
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
          const kickoff = f.starting_at || f.date || new Date().toISOString();
          const state = deriveState(kickoff);
          return {
            id: "sm-" + f.id, sport: "football", league: f.league?.name ?? "Football", leagueLogo: f.league?.image_path ?? "",
            home, away, homeLogo: f.participants?.[0]?.image_path ?? "", awayLogo: f.participants?.[1]?.image_path ?? "",
            kickoff, state, minute: f.minute ?? null,
            scoreHome: state === "UPCOMING" ? null : (f.scores?.[0]?.score?.goals ?? null),
            scoreAway: state === "UPCOMING" ? null : (f.scores?.[1]?.score?.goals ?? null),
            markets: [], provider: "Sportmonks", updated: Date.now()
          };
        });

        // Merge The Odds API prices
        const r = await oddsApi("soccer_epl");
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
}`;

fs.writeFileSync("app/api/sports/route.ts", routeContent, "utf8");
console.log("✓ REWRITTEN route.ts");

// ============ page.tsx — إعادة كتابة كاملة ============
const pageContent = `"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useApp } from "@/components/Shell";
import Icon from "@/components/Icon";
import BetSlip, { type Selection } from "@/components/BetSlip";
import { SPORTS, tr } from "@/lib/catalog";

function deriveState(kickoff: string): "LIVE" | "UPCOMING" | "FINISHED" {
  const start = new Date(kickoff).getTime();
  const now = Date.now();
  if (isNaN(start)) return "UPCOMING";
  if (now < start) return "UPCOMING";
  if (now > start + 5400000) return "FINISHED";
  return "LIVE";
}

export default function SportPage() {
  const { sport } = useParams<{ sport: string }>();
  const def = SPORTS.find(s => s.key === sport);
  const { lang } = useApp();
  const [data, setData] = useState<any>({ fixtures: [] });
  const [loading, setLoading] = useState(true);
  const [scope, setScope] = useState("all");
  const [q, setQ] = useState("");
  const [sels, setSels] = useState<Selection[]>([]);

  const load = useCallback(() => {
    setLoading(true);
    fetch(\`/api/sports?sport=\${sport}&scope=\${scope}\`, { cache: "no-store" })
      .then(r => r.json()).then(d => { setData(d); setLoading(false); })
      .catch(() => { setData({ fixtures: [], source: "error" }); setLoading(false); });
  }, [sport, scope]);

  useEffect(() => { load(); const iv = setInterval(load, 120000); return () => clearInterval(iv); }, [load]);

  const list = useMemo(() => {
    return (data.fixtures ?? []).filter((f: any) => {
      const st = deriveState(f.kickoff);
      if (scope === "live" && st !== "LIVE") return false;
      if (scope === "upcoming" && st !== "UPCOMING") return false;
      if (scope === "finished" && st !== "FINISHED") return false;
      return (f.home + f.away + f.league).toLowerCase().includes(q.toLowerCase());
    }).map((f: any) => ({ ...f, _state: deriveState(f.kickoff) }));
  }, [data, q, scope]);

  const toggle = (f: any, m: any, p: any) => {
    const key = \`\${f.id}|\${m.key}|\${p.label}\`;
    setSels(prev => prev.some(s => s.key === key) ? prev.filter(s => s.key !== key)
      : [...prev.filter(s => !s.key.startsWith(\`\${f.id}|\${m.key}|\`)), { key, fixture: f.id, label: \`\${f.home} v \${f.away}\`, market: m.name, pick: p.label, price: p.price }]);
  };
  const has = (f: any, m: any, p: any) => sels.some(s => s.key === \`\${f.id}|\${m.key}|\${p.label}\`);

  return (
    <div className="split">
      <div className="col">
        <div className="bt wrap">
          <h1 className="h2" style={{ margin: 0 }}><Icon name={def?.icon ?? "football"} />{def ? (lang === "ar" ? def.ar : lang === "fr" ? def.fr : def.en) : sport}</h1>
          <div className="row">
            <span className={"tag " + (data.simulated ? "v" : "j")}>{data.simulated ? "SIMULATED" : (data.source ?? "LIVE PROVIDER")}</span>
            <button className="btn o s" onClick={load}><Icon name="refresh" /></button>
          </div>
        </div>

        {data.simulated
          ? <div className="note v">Odds unavailable from providers.</div>
          : <div className="note j">Live market data. Some markets may be unavailable.</div>}

        <div className="bt wrap">
          <div className="tabs" style={{ margin: 0 }}>
            {[["all", tr(lang, "all")], ["live", tr(lang, "live")], ["upcoming", tr(lang, "upcoming")], ["finished", tr(lang, "finished")]].map(([k, l]) => (
              <button key={k} className={"tab" + (scope === k ? " on" : "")} onClick={() => setScope(k)}>{k === "live" && <span className="dot" style={{ display: "inline-block", marginInlineEnd: 6 }} />}{l}</button>
            ))}
          </div>
          <input className="in" style={{ maxWidth: 230 }} placeholder="Search team or league..." value={q} onChange={e => setQ(e.target.value)} />
        </div>

        {loading && [0, 1, 2].map(i => <div key={i} className="skel" />)}
        {!loading && !list.length && <div className="empty"><Icon name="search" /><div>No matches for this search.</div></div>}

        {list.map((f: any) => (
          <div key={f.id} className="match">
            <div className="bt xxs faint">
              <span className="row" style={{ gap: 6 }}>{f.leagueLogo && <img src={f.leagueLogo} alt="" style={{ width: 16, height: 16, objectFit: "contain" }} />}<span className="clip">{f.league}</span></span>
              <span className="row" style={{ gap: 6 }}>{f._state === "LIVE" && <span className="dot" />}
                {f._state === "LIVE" ? (f.minute ? \`\${f.minute}'\` : "LIVE") : f._state === "UPCOMING" ? new Date(f.kickoff).toLocaleString([], { weekday: "short", hour: "2-digit", minute: "2-digit" }) : "FT"}</span>
            </div>
            <div className="teams">
              <div className="tm"><div className="crest-sm">{f.homeLogo ? <img src={f.homeLogo} alt="" /> : <b>{f.home[0]}</b>}</div><span className="clip">{f.home}</span></div>
              <div className="score">{f._state === "UPCOMING" ? "-:-" : \`\${f.scoreHome ?? 0} : \${f.scoreAway ?? 0}\`}</div>
              <div className="tm r"><div className="crest-sm">{f.awayLogo ? <img src={f.awayLogo} alt="" /> : <b>{f.away[0]}</b>}</div><span className="clip">{f.away}</span></div>
            </div>
            {f.markets.slice(0, 2).map((m: any) => (
              <div key={m.key} style={{ marginBottom: 8 }}>
                <div className="xxs faint" style={{ marginBottom: 5 }}>{m.name}</div>
                <div className="odds" style={{ gridTemplateColumns: \`repeat(\${Math.min(3, m.picks.length)},1fr)\` }}>
                  {m.picks.slice(0, 6).map((p: any) => (
                    <button key={p.label} className={"odd" + (has(f, m, p) ? " on" : "")} onClick={() => toggle(f, m, p)}><i>{p.label}</i><b>{Number(p.price).toFixed(2)}</b></button>
                  ))}
                </div>
              </div>
            ))}
            <div className="bt" style={{ marginTop: 8 }}>
              <span className="xxs faint clip">{f.provider}</span>
              <Link href={\`/sports/\${sport}/\${f.id}\`} className="btn g s">{f.markets.length > 0 ? \`+\${f.markets.length} markets\` : "Odds unavailable"}</Link>
            </div>
          </div>
        ))}
      </div>
      <BetSlip selections={sels} remove={k => setSels(p => p.filter(s => s.key !== k))} clear={() => setSels([])} />
    </div>
  );
}`;

fs.writeFileSync("app/sports/[sport]/page.tsx", pageContent, "utf8");
console.log("✓ REWRITTEN page.tsx");
