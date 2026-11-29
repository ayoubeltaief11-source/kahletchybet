const fs = require("fs");
let n = 0;
function patch(p, from, to) {
  if (!fs.existsSync(p)) { console.log("MISSING " + p); return; }
  let t = fs.readFileSync(p, "utf8");
  if (t.indexOf("prepare: false") >= 0) { console.log("ALREADY OK " + p); return; }
  if (t.indexOf(from) < 0) { console.log("PATTERN NOT FOUND " + p); return; }
  fs.writeFileSync(p, t.split(from).join(to), "utf8");
  n++; console.log("FIXED " + p);
}
patch("lib/db.ts",
  'mod.default(URL_PG, { ssl: "require", max: 5, idle_timeout: 20 })',
  'mod.default(URL_PG, { ssl: "require", max: 5, idle_timeout: 20, prepare: false })');
patch("lib/td-store.ts",
  'm.default(PG, { ssl: "require", max: 4, idle_timeout: 20 })',
  'm.default(PG, { ssl: "require", max: 4, idle_timeout: 20, prepare: false })');
patch("lib/sports/store.ts",
  'm.default(PG, { ssl: "require", max: 3, idle_timeout: 20 })',
  'm.default(PG, { ssl: "require", max: 3, idle_timeout: 20, prepare: false })');
console.log("FILES CHANGED: " + n);
