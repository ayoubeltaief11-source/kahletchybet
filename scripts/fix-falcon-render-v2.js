const fs = require("fs");
const p = "src/kb3/slots/falcon-dunes/FalconGame.tsx";
let t = fs.readFileSync(p, "utf8");

const oldRender = `{strip.map(function (cell, r) {
                        return <div key={r} className="fd-cell" data-c={c} data-r={r >= FILL ? r - FILL : r}><SymImg sym={cell.sym} mult={cell.wildMult}/></div>;
                      })}`;

const newRender = `{strip.slice(FILL).map(function (cell, i) {
                        return <div key={i} className="fd-cell" data-c={c} data-r={i}><SymImg sym={cell.sym} mult={cell.wildMult}/></div>;
                      })}`;

if (t.includes(oldRender)) {
  t = t.replace(oldRender, newRender);
  fs.writeFileSync(p, t, "utf8");
  console.log("✓ FIXED FalconGame.tsx: render only last 3 cells per column");
} else {
  console.log("✗ Pattern not found");
}
