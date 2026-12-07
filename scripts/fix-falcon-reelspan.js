const fs = require("fs");
const p = "src/kb3/slots/falcon-dunes/falcon.css";
let t = fs.readFileSync(p, "utf8");
const before = t;
t = t.replace(".fd-reel{position:relative;overflow:hidden;height:100%;}",
  ".fd-reel{position:relative;overflow:hidden;height:100%;grid-row:1/-1;}");
if (t !== before) { fs.writeFileSync(p, t, "utf8"); console.log("OK reel spans all 3 rows"); } else { console.log("NOT FOUND"); }
