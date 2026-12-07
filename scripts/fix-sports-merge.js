const fs = require("fs");

// ============ /api/sports/route.ts ============
let p = "app/api/sports/route.ts";
let t = fs.readFileSync(p, "utf8");

// 1) إصلاح state: UPCOMING/LIVE/FINISHED بناءً على starting_at
const oldState = `kickoff: f.starting_at ?? new Date().toISOString(), state: "LIVE" as const, minute: f.minute ?? null,
            scoreHome: f.scores?.[0]?.score?.goals ?? 0, scoreAway: f.scores?.[1]?.score?.goals ?? 0,`;

const newState = `kickoff: f.starting_at ?? new Date().toISOString(),
            state: (() => { const start = new Date(f.starting_at ?? f.date).getTime(); const now = Date.now(); return now < start ? "UPCOMING" : (now > start + 5400000) ? "FINISHED" : "LIVE"; })(),
            minute: f.minute ?? null,
            scoreHome: f.scores?.[0]?.score?.goals ?? null, scoreAway: f.scores?.[1]?.score?.goals ?? null,`;

if (t.includes(oldState)) {
  t = t.replace(oldState, newState);
  console.log("✓ FIXED state derivation");
}

// 2) إصلاح all: جمع upcoming+live
const oldAll = `const smEndpoint = scope === "finished" ? "/results" : scope === "upcoming" ? "/fixtures" : "/livescores";`;
const newAll = `const smEndpoint = scope === "finished" ? "/results" : scope === "upcoming" ? "/fixtures" : scope === "all" ? "/fixtures" : "/livescores";`;

if (t.includes(oldAll)) {
  t = t.replace(oldAll, newAll);
  console.log("✓ FIXED all scope to use /fixtures");
}

// 3) دمج The Odds API للـfootball (soccer_epl)
const oldFootballEnd = `return ok({ configured: true, source: "Sportmonks", simulated: false, fixtures });`;
const newFootballEnd = `// دمج The Odds API للـfootball (soccer_epl)
      const sportKey = "soccer_epl";
      const r = await oddsApi(sportKey);
      if (r.configured && r.ok && (r.events ?? []).length > 0) {
        const oddsFixtures = mapOddsApi(r.events ?? [], "football");
        fixtures = fixtures.map(f => {
          const match = oddsFixtures.find(o => o.home.toLowerCase() === f.home.toLowerCase() && o.away.toLowerCase() === f.away.toLowerCase());
          if (match) return { ...f, markets: [...f.markets, ...match.markets], provider: f.provider + " + The Odds API" };
          return f;
        });
      }
      return ok({ configured: true, source: "Sportmonks + The Odds API", simulated: false, fixtures });`;

if (t.includes(oldFootballEnd)) {
  t = t.replace(oldFootballEnd, newFootballEnd);
  console.log("✓ ADDED The Odds API merge for football");
}

fs.writeFileSync(p, t, "utf8");

// ============ [sport]/page.tsx — إصلاح عرض UPCOMING ============
p = "app/sports/[sport]/page.tsx";
t = fs.readFileSync(p, "utf8");

// تغيير عرض النتيجة: null للقادمة
const oldScore = `<div className="score"><b>{f.scoreHome ?? 0}</b><span>:</span><b>{f.scoreAway ?? 0}</b></div>`;
const newScore = `<div className="score"><b>{f.scoreHome ?? "-"}</b><span>:</span><b>{f.scoreAway ?? "-"}</b></div>`;

if (t.includes(oldScore)) {
  t = t.replace(oldScore, newScore);
  console.log("✓ FIXED score display for UPCOMING");
}

fs.writeFileSync(p, t, "utf8");
