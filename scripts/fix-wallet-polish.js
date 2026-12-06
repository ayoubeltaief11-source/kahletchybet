const fs = require("fs");

// 1) wallet: remove TD dup, fix date, fix kind label
let p = "app/wallet/page.tsx";
let t = fs.readFileSync(p, "utf8");
const before = t;
t = t.replace("{r.amount >= 0 ? \"+\" : \"\"}{fmt(r.amount)} TD", "{r.amount >= 0 ? \"+\" : \"\"}{fmt(r.amount)}");
t = t.replace("new Date(r.ts).toLocaleString()", "new Date(r.created).toLocaleString()");
t = t.replace("<div style={{ fontWeight: 650 }}>{r.kind}</div>", "<div style={{ fontWeight: 650 }}>{String(r.kind).toUpperCase()}</div>");
if (t !== before) { fs.writeFileSync(p, t, "utf8"); console.log("FIXED app/wallet/page.tsx"); } else { console.log("NO CHANGE wallet"); }

// 2) globals: stat responsive number + proper tabs styling
p = "app/globals.css";
t = fs.readFileSync(p, "utf8");
t = t.replace(".stat b{display:block;font-size:27px;font-weight:900;letter-spacing:-1px;font-variant-numeric:tabular-nums;line-height:1.2}",
  ".stat b{display:block;font-size:clamp(16px,1.8vw,22px);font-weight:900;letter-spacing:-.5px;font-variant-numeric:tabular-nums;line-height:1.25;white-space:normal;overflow-wrap:anywhere}");
t += "\r\n.tabs{display:flex;gap:8px;flex-wrap:wrap;margin:4px 0}\r\n.tabs button{padding:9px 16px;border-radius:10px;background:var(--coal);border:1px solid var(--edge);color:var(--dim);font-weight:800;font-size:11px;letter-spacing:.6px;cursor:pointer;transition:.16s;min-height:44px}\r\n.tabs button.on{background:linear-gradient(135deg,var(--gold-hi),var(--gold));color:#211705;border-color:var(--gold)}\r\n.tabs button:hover:not(.on){border-color:var(--gold);color:var(--gold-hi);background:var(--panel)}\r\n";
fs.writeFileSync(p, t, "utf8");
console.log("FIXED app/globals.css");
