const fs = require("fs");

// ============ /api/sports/route.ts ============
let p = "app/api/sports/route.ts";
let t = fs.readFileSync(p, "utf8");

// 1) حذف import
t = t.replace(/import \{ simFixtures, buildMarkets \} from "@\/lib\/sim";\n/, '');

// 2) حذف fallback function
t = t.replace(/const fallback = \(reason: string, configured: boolean\) =>[\s\S]*?notice: "Educational demo data\." \}\);\n/, '');

// 3) استبدال return fallback(...)
t = t.replace(/return fallback\("Markets temporarily unavailable\.", true\);/g, 
  'return ok({ configured: true, source: "none", simulated: false, fixtures: [], message: "No data available from providers." });');

// 4) حذف buildMarkets الإضافية للـfootball (L36)
t = t.replace(/fixtures = fixtures\.map\(f => f\.markets\.length \? f : \{ \.\.\.f, markets: buildMarkets\(f\.id, "football", f\.home, f\.away\), provider: f\.provider \+ " \+ simulated markets" \}\);\n/, '');

// 5) حذف buildMarkets لـSportmonks (L50)
t = t.replace(/markets: buildMarkets\("sm-" \+ f\.id, "football", home, away\),/g, 'markets: [],');

// 6) حذف buildMarkets لـThe Odds API (L66)
t = t.replace(/fixtures = fixtures\.map\(f => \(\{ \.\.\.f, markets: \[\.\.\.f\.markets, \.\.\.buildMarkets\(f\.id, sport, f\.home, f\.away\)\.filter\(m => !f\.markets\.some\(x => x\.key === m\.key\)\)\] \}\)\);\n/, 
  'fixtures = fixtures.map(f => ({ ...f }));\n');

fs.writeFileSync(p, t, "utf8");
console.log("✓ CLEANED /api/sports/route.ts");

// ============ /api/sports/fixture/route.ts ============
p = "app/api/sports/fixture/route.ts";
t = fs.readFileSync(p, "utf8");

// 1) حذف import
t = t.replace(/import \{ simFixtureById, simFixtures, buildMarkets \} from "@\/lib\/sim";\n/, '');

// 2) حذف sim- handling
t = t.replace(/if \(id\.startsWith\("sim-"\)\) \{[\s\S]*?return ok\(\{ fixture: f, simulated: true, source: "kahlatchybet Markets" \}\);\n\s*\}\n/, '');

// 3) حذف buildMarkets الإضافية لـAPI-Football (L24)
t = t.replace(/const extra = buildMarkets\(f\.id, "football", f\.home, f\.away\)\.filter\(m => !f\.markets\.some\(x => x\.key === m\.key\)\);\n/, '');
t = t.replace(/return ok\(\{ fixture: \{ \.\.\.f, markets: \[\.\.\.f\.markets, \.\.\.extra\] \}, simulated: false, source: "API-Football" \}\);/, 
  'return ok({ fixture: f, simulated: false, source: "API-Football" });');

// 4) حذف buildMarkets لـThe Odds API (L34)
t = t.replace(/const extra = buildMarkets\(f\.id, sp, f\.home, f\.away\)\.filter\(m => !f\.markets\.some\(x => x\.key === m\.key\)\);\n/, '');
t = t.replace(/return ok\(\{ fixture: \{ \.\.\.f, markets: \[\.\.\.f\.markets, \.\.\.extra\] \}, simulated: false, source: "The Odds API" \}\);/, 
  'return ok({ fixture: f, simulated: false, source: "The Odds API" });');

// 5) حذف simFixtures fallback (L40)
t = t.replace(/const anyFix = simFixtures\("football", "all"\)\.find\(f => f\.id === id\);\n\s*if \(anyFix\) return ok\(\{ fixture: anyFix, simulated: true, source: "kahlatchybet Markets" \}\);\n/, '');

fs.writeFileSync(p, t, "utf8");
console.log("✓ CLEANED /api/sports/fixture/route.ts");
