const fs = require("fs");
const p = "src/kb3/slots/falcon-dunes/falcon.css";
let t = fs.readFileSync(p, "utf8");
const before = t;
t = t.replace(/\.fd-cell\{height:calc\(100% \/ 3\);\}/, ".fd-cell{height:calc(100% / 15);}");
if (t !== before) { fs.writeFileSync(p, t, "utf8"); console.log("OK cell=strip/15"); } else { console.log("NOT FOUND"); }
