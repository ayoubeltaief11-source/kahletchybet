const fs = require("fs");
const p = "src/kb3/slots/falcon-dunes/FalconGame.tsx";
let t = fs.readFileSync(p, "utf8");

// إصلاح بناء strips من grid
const oldStrips = `const [strips, setStrips] = useState<Cell[][]>(function () {
  });`;

const newStrips = `const [strips, setStrips] = useState<Cell[][]>(function () {
    const g = makeGrid(mulberry32(1234), REEL_WEIGHTS);
    return g.map(function (col, i) { return buildStrip(mulberry32(100 + i), col); });
  });`;

if (t.includes(oldStrips)) {
  t = t.replace(oldStrips, newStrips);
  fs.writeFileSync(p, t, "utf8");
  console.log("✓ FIXED FalconGame.tsx: strips now built from grid");
} else {
  console.log("✗ Pattern not found in FalconGame.tsx");
}
