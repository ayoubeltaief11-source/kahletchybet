const fs = require("fs");
const p = "app/api/sports/route.ts";
let t = fs.readFileSync(p, "utf8");

// regex مرن يتجاهل line endings والـindentation
const re = /const ids = base\.response\.slice\(0, 20\)\.map\(\(f: any\) => f\.fixture\?\.id\)\.filter\(Boolean\);[\s\S]*?if \(o\.configured && o\.ok\) oddsMap = mapApiFootballOdds\(o\.response \?\? \[\]\);[\s\S]*?\}/;

const repl = `const ids = base.response.slice(0, 10).map((f: any) => f.fixture?.id).filter(Boolean);
        if (ids.length && scope !== "finished") {
          for (const fid of ids) {
            const o = await apiFootball("/odds", { fixture: String(fid) });
            if (o.configured && o.ok) {
              const m = mapApiFootballOdds(o.response ?? []);
              m.forEach((v, k) => oddsMap.set(k, v));
            }
          }
        }`;

if (re.test(t)) {
  t = t.replace(re, repl);
  fs.writeFileSync(p, t, "utf8");
  console.log("OK odds loop applied");
} else {
  console.log("FAIL regex did not match");
}
