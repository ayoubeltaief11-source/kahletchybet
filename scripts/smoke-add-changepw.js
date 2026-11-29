const fs = require("fs");
const p = "scripts/smoke.js";
let t = fs.readFileSync(p, "utf8");
if (t.indexOf('"/change-password"') < 0) {
  t = t.replace('"/login"', '"/login","/change-password"');
  fs.writeFileSync(p, t, "utf8");
  console.log("smoke: /change-password added");
} else console.log("smoke: already covered");
