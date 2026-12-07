const fs = require("fs");

// ============ /api/sports/route.ts ============
let p = "app/api/sports/route.ts";
let lines = fs.readFileSync(p, "utf8").split("\n");
let out = [];
let skipBlock = false;
let braceCount = 0;

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  
  // 1) حذف import sim
  if (line.includes("simFixtures") && line.includes("import")) continue;
  
  // 2) حذف fallback function (من const fallback إلى })
  if (line.includes("const fallback = (reason: string")) {
    skipBlock = true;
    braceCount = 0;
  }
  if (skipBlock) {
    braceCount += (line.match(/\{/g) || []).length;
    braceCount -= (line.match(/\}/g) || []).length;
    if (braceCount <= 0 && line.includes("}")) {
      skipBlock = false;
    }
    continue;
  }
  
  // 3) حذف return fallback(...)
  if (line.includes("return fallback(")) {
    out.push('        return ok({ configured: true, source: "none", simulated: false, fixtures: [], message: "No data available from providers." });');
    continue;
  }
  
  // 4) حذف buildMarkets للـfootball (L36)
  if (line.includes("buildMarkets(f.id, \"football\"") && line.includes("simulated markets")) continue;
  
  // 5) حذف buildMarkets لـSportmonks (L50)
  if (line.includes("buildMarkets(\"sm-\"")) {
    out.push(line.replace(/markets: buildMarkets\("sm-" \+ f\.id, "football", home, away\)/, 'markets: []'));
    continue;
  }
  
  // 6) حذف buildMarkets لـThe Odds API (L66)
  if (line.includes("buildMarkets(f.id, sport") && line.includes("filter")) continue;
  
  out.push(line);
}

fs.writeFileSync(p, out.join("\n"), "utf8");
console.log("✓ CLEANED /api/sports/route.ts (" + (lines.length - out.length) + " lines removed)");

// ============ /api/sports/fixture/route.ts ============
p = "app/api/sports/fixture/route.ts";
lines = fs.readFileSync(p, "utf8").split("\n");
out = [];
skipBlock = false;
braceCount = 0;

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  
  // 1) حذف import
  if (line.includes("simFixtureById") && line.includes("import")) continue;
  
  // 2) حذف sim- handling block
  if (line.includes('if (id.startsWith("sim-"))')) {
    skipBlock = true;
    braceCount = 0;
  }
  if (skipBlock) {
    braceCount += (line.match(/\{/g) || []).length;
    braceCount -= (line.match(/\}/g) || []).length;
    if (braceCount <= 0 && line.includes("}")) {
      skipBlock = false;
    }
    continue;
  }
  
  // 3) حذف buildMarkets للـAPI-Football
  if (line.includes("const extra = buildMarkets(f.id, \"football\"")) continue;
  
  // 4) حذف buildMarkets لـThe Odds API
  if (line.includes("const extra = buildMarkets(f.id, sp")) continue;
  
  // 5) حذف simFixtures fallback
  if (line.includes("simFixtures(\"football\"")) continue;
  if (line.includes("if (anyFix) return ok({ fixture: anyFix")) continue;
  
  out.push(line);
}

fs.writeFileSync(p, out.join("\n"), "utf8");
console.log("✓ CLEANED /api/sports/fixture/route.ts (" + (lines.length - out.length) + " lines removed)");
