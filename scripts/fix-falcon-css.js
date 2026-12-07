const fs = require("fs");
const p = "src/kb3/slots/falcon-dunes/falcon.css";
let t = fs.readFileSync(p, "utf8");

// إضافة ارتفاع للـstrip
if (t.indexOf(".fd-strip{height:") < 0) {
  t = t.replace(".fd-strip{position:relative;will-change:transform;}",
    ".fd-strip{position:relative;will-change:transform;height:500%;}");
  fs.writeFileSync(p, t, "utf8");
  console.log("✓ FIXED falcon.css: .fd-strip height:500% (FILL+ROWS/ROWS = 15/3 = 5×)");
} else {
  console.log("✗ Pattern not found");
}
