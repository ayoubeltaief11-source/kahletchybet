const fs = require("fs");
const p = "app/api/sports/route.ts";
let t = fs.readFileSync(p, "utf8");

// 1) const fixtures → let fixtures (L43)
t = t.replace(/const fixtures = sm\.data\.map/, 'let fixtures = sm.data.map');

// 2) state derivation (L49)
t = t.replace(
  /kickoff: f\.starting_at \?\? new Date\(\)\.toISOString\(\), state: "LIVE" as const, minute: f\.minute \?\? null,/,
  `kickoff: f.starting_at ?? new Date().toISOString(),
            state: (() => { const start = new Date(f.starting_at ?? f.date).getTime(); const now = Date.now(); return now < start ? "UPCOMING" : (now > start + 5400000) ? "FINISHED" : "LIVE"; })(),
            minute: f.minute ?? null,`
);

// 3) score = null للقادمة (L50)
t = t.replace(
  /scoreHome: f\.scores\?\.\[0\]\?\.score\?\.goals \?\? 0, scoreAway: f\.scores\?\.\[1\]\?\.score\?\.goals \?\? 0,/,
  `scoreHome: f.scores?.[0]?.score?.goals ?? null, scoreAway: f.scores?.[1]?.score?.goals ?? null,`
);

// 4) إزالة القوس الزائد L66
// L65: return ok(...); L66: }] L67: empty L68: return ok(none)
t = t.replace(/return ok\(\{ configured: true, source: "Sportmonks \+ The Odds API", simulated: false, fixtures \}\);\n\s*\}\]\n\n\s*return ok\(\{ configured: true, source: "none"/,
  'return ok({ configured: true, source: "Sportmonks + The Odds API", simulated: false, fixtures });\n    }\n\n    return ok({ configured: true, source: "none"');

fs.writeFileSync(p, t, "utf8");
console.log("✓ ALL FIXES APPLIED");
