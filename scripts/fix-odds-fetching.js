const fs = require("fs");
const p = "app/api/sports/route.ts";
let t = fs.readFileSync(p, "utf8");

const old = `        const ids = base.response.slice(0, 20).map((f: any) => f.fixture?.id).filter(Boolean);
        if (ids.length && scope !== "finished") {
          const o = await apiFootball("/odds", { fixture: String(ids[0]) });
          if (o.configured && o.ok) oddsMap = mapApiFootballOdds(o.response ?? []);
        }`;

const new_ = `        const ids = base.response.slice(0, 10).map((f: any) => f.fixture?.id).filter(Boolean);
        if (ids.length && scope !== "finished") {
          for (const fid of ids) {
            const o = await apiFootball("/odds", { fixture: String(fid) });
            if (o.configured && o.ok) {
              const m = mapApiFootballOdds(o.response ?? []);
              m.forEach((v, k) => oddsMap.set(k, v));
            }
          }
        }`;

if (t.includes(old)) {
  t = t.replace(old, new_);
  fs.writeFileSync(p, t, "utf8");
  console.log("✓ FIXED odds fetching for multiple fixtures");
} else {
  console.log("✗ Pattern not found");
}
