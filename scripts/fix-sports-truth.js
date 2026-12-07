const fs = require("fs");
let fails = [];

// ===== الواجهة: مصدر حقيقة واحد = kickoff =====
let p = "app/sports/[sport]/page.tsx";
let t = fs.readFileSync(p, "utf8");

// L29: فلترة التبويبات بـstate المشتق من kickoff (يخفي المنتهية من Direct)
const old29 = '  const list = useMemo(() => (data.fixtures ?? []).filter((f: any) => (f.home + f.away + f.league).toLowerCase().includes(q.toLowerCase())), [data, q]);';
const new29 = '  const list = useMemo(() => (data.fixtures ?? []).filter((f: any) => { const st = (() => { const s = new Date(f.kickoff).getTime(); const n = Date.now(); return n < s ? "UPCOMING" : (n > s + 5400000) ? "FINISHED" : "LIVE"; })(); if (scope === "live" && st !== "LIVE") return false; if (scope === "upcoming" && st !== "UPCOMING") return false; if (scope === "finished" && st !== "FINISHED") return false; return (f.home + f.away + f.league).toLowerCase().includes(q.toLowerCase()); }), [data, q, scope]);';
if (t.includes(old29)) t = t.split(old29).join(new29); else fails.push("L29 not found");

// L73: النتيجة فقط إذا المباراة بدأت فعلاً (يخفي 0:0 الكاذب)
const old73 = '              <div className="score">{f.scoreHome ?? "-"} : {f.scoreAway ?? "-"}</div>';
const new73 = '              <div className="score">{(f.state === "LIVE" || f.state === "FINISHED") ? `${f.scoreHome ?? 0} : ${f.scoreAway ?? 0}` : "-:-"}</div>';
if (t.includes(old73)) t = t.split(old73).join(new73); else fails.push("L73 not found");

if (!fails.length) { fs.writeFileSync(p, t, "utf8"); console.log("OK page.tsx"); }

// ===== الـAPI: finished -> /fixtures بأمس (لأن /results ميت) =====
p = "app/api/sports/route.ts";
t = fs.readFileSync(p, "utf8");

const old35 = '      const smEndpoint = scope === "finished" ? "/results" : scope === "upcoming" ? "/fixtures" : scope === "all" ? "/fixtures" : "/livescores";';
const new35 = '      const smEndpoint = scope === "finished" ? "/fixtures" : scope === "upcoming" ? "/fixtures" : scope === "all" ? "/fixtures" : "/livescores";';
if (t.includes(old35)) t = t.split(old35).join(new35); else fails.push("L35 not found");

const old39 = '        smParams.date = new Date().toISOString().slice(0, 10);';
const new39 = '        smParams.date = scope === "finished" ? new Date(Date.now() - 86400000).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10);';
if (t.includes(old39)) t = t.split(old39).join(new39); else fails.push("L39 not found");

if (!fails.length) { fs.writeFileSync(p, t, "utf8"); console.log("OK route.ts"); }

if (fails.length) { console.log("FAIL: " + fails.join(" | ")); process.exit(1); }
console.log("ALL 4 PATCHES APPLIED");
