const fs = require("fs");
const p = "app/globals.css";
let t = fs.readFileSync(p, "utf8");
if (t.indexOf(".kb-row{") >= 0) { console.log("ALREADY DEFINED"); process.exit(0); }
const css = "\r\n.kb-row{display:flex;gap:13px;overflow-x:auto;padding:4px 2px 10px;scroll-snap-type:x proximity;scrollbar-width:thin;scrollbar-color:#e8b33c #0d1420}\r\n.kb-row::-webkit-scrollbar{height:9px}\r\n.kb-row::-webkit-scrollbar-track{background:#0d1420;border-radius:5px;border:1px solid #1d2938}\r\n.kb-row::-webkit-scrollbar-thumb{background:linear-gradient(90deg,#e8b33c,#7a5104);border-radius:5px}\r\n.kb-row::-webkit-scrollbar-thumb:hover{background:linear-gradient(90deg,#ffd97a,#e8b33c)}\r\n";
t = t + css;
fs.writeFileSync(p, t, "utf8");
console.log("FIXED app/globals.css");
