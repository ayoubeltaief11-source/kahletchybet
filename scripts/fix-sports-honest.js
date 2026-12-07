const fs = require("fs");

// ============ [sport]/page.tsx ============
let p = "app/sports/[sport]/page.tsx";
let t = fs.readFileSync(p, "utf8");

// 1) حذف النص الكاذب L49
t = t.replace(/Markets are temporarily unavailable\. Markets are mathematically generated for the educational demo and are not real bookmaker prices\./g, 
  "Odds unavailable from providers.");

// 2) تغيير L50 (Live market data)
t = t.replace(/Live market data\. Some markets may be unavailable\./g, 
  "Live market data. Some markets may be unavailable.");

// 3) L88: إذا 0 markets، اعرض "Odds unavailable" بدلاً من "+0 markets"
t = t.replace(/\+\{f\.markets\.length\} markets/g, 
  '{f.markets.length > 0 ? `+${f.markets.length} markets` : "Odds unavailable"}');

fs.writeFileSync(p, t, "utf8");
console.log("✓ FIXED [sport]/page.tsx");

// ============ [id]/page.tsx ============
p = "app/sports/[sport]/[id]/page.tsx";
t = fs.readFileSync(p, "utf8");

// حذف "PROVIDER + SIMULATED"
t = t.replace(/PROVIDER \+ SIMULATED/g, "PROVIDER");
t = t.replace(/SIMULATED MARKETS/g, "MARKETS");

fs.writeFileSync(p, t, "utf8");
console.log("✓ FIXED [id]/page.tsx");

// ============ /api/sports/route.ts ============
p = "app/api/sports/route.ts";
t = fs.readFileSync(p, "utf8");

// توسيع Sportmonks: إضافة /fixtures و /results
const oldSportmonks = `const sm = await sportmonks("/livescores", { include: "participants;league;scores" });`;
const newSportmonks = `const smEndpoint = scope === "finished" ? "/results" : scope === "upcoming" ? "/fixtures" : "/livescores";
      const smParams = scope === "upcoming" ? { include: "participants;league", date: new Date().toISOString().slice(0, 10) } 
        : scope === "finished" ? { include: "participants;league;scores", date: new Date().toISOString().slice(0, 10) }
        : { include: "participants;league;scores" };
      const sm = await sportmonks(smEndpoint, smParams);`;

if (t.includes(oldSportmonks)) {
  t = t.replace(oldSportmonks, newSportmonks);
  console.log("✓ EXPANDED Sportmonks endpoints");
}

// إضافة The Odds API لـfootball
const oldOddsApi = `const r = await oddsApi(sport);`;
const newOddsApi = `const sportKey = sport === "football" ? "soccer_epl" : sport;
    const r = await oddsApi(sportKey);`;

if (t.includes(oldOddsApi)) {
  t = t.replace(oldOddsApi, newOddsApi);
  console.log("✓ ADDED The Odds API for football");
}

fs.writeFileSync(p, t, "utf8");
