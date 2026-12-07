const fs = require("fs");

// ============ route.ts — إعادة كتابة منطق Sportmonks ============
let p = "app/api/sports/route.ts";
let t = fs.readFileSync(p, "utf8");

// 1) إصلاح Sportmonks endpoint + params
const oldSm = `const smEndpoint = scope === "finished" ? "/fixtures" : scope === "upcoming" ? "/fixtures" : scope === "all" ? "/fixtures" : "/livescores";
      const smParams: Record<string, string> = { include: "participants;league;scores" };
      if (scope === "upcoming" || scope === "finished") {
        smParams.include = scope === "upcoming" ? "participants;league" : "participants;league;scores";
        smParams.date = scope === "finished" ? new Date(Date.now() - 86400000).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10);
      }`;

const newSm = `const smEndpoint = scope === "live" ? "/livescores" : "/fixtures";
      const smParams: Record<string, string> = { include: "participants;league;scores" };
      if (scope === "upcoming") {
        smParams.start_date = new Date().toISOString().slice(0, 10);
        smParams.end_date = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
      } else if (scope === "finished") {
        smParams.start_date = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);
        smParams.end_date = new Date().toISOString().slice(0, 10);
      } else if (scope === "all") {
        smParams.start_date = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);
        smParams.end_date = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
      }`;

if (t.includes(oldSm)) t = t.replace(oldSm, newSm);

// 2) إصلاح kickoff + state + scores
const oldMap = `kickoff: f.starting_at ?? new Date().toISOString(),
            state: (() => { const start = new Date(f.starting_at ?? f.date).getTime(); const now = Date.now(); return now < start ? "UPCOMING" : (now > start + 5400000) ? "FINISHED" : "LIVE"; })(),
            minute: f.minute ?? null,
            scoreHome: f.scores?.[0]?.score?.goals ?? null, scoreAway: f.scores?.[1]?.score?.goals ?? null,`;

const newMap = `kickoff: f.starting_at || f.date || new Date().toISOString(),
            state: f.time?.status?.short === "LIVE" ? "LIVE" : 
                   f.time?.status?.short === "FT" ? "FINISHED" : 
                   (f.starting_at && new Date(f.starting_at).getTime() > Date.now()) ? "UPCOMING" : "FINISHED",
            minute: f.minute ?? null,
            scoreHome: f.scores?.[0]?.score?.goals ?? null, scoreAway: f.scores?.[1]?.score?.goals ?? null,`;

if (t.includes(oldMap)) t = t.replace(oldMap, newMap);

// 3) إصلاح تطابق الأسماء (normalize)
const oldMerge = `const match = oddsFixtures.find(o => o.home.toLowerCase() === f.home.toLowerCase() && o.away.toLowerCase() === f.away.toLowerCase());`;
const newMerge = `const normalize = (name: string) => name.replace(/\\b(FC|CF|SC|AC|RC|US|AS|SS|Hotspur|City|United|Wanderers)\\b/gi, '').replace(/\\s+/g, ' ').trim();
          const match = oddsFixtures.find(o => normalize(o.home).toLowerCase() === normalize(f.home).toLowerCase() && normalize(o.away).toLowerCase() === normalize(f.away).toLowerCase());`;

if (t.includes(oldMerge)) t = t.replace(oldMerge, newMerge);

fs.writeFileSync(p, t, "utf8");
console.log("✓ FIXED route.ts");

// ============ page.tsx — الاعتماد على f.state من الـAPI ============
p = "app/sports/[sport]/page.tsx";
t = fs.readFileSync(p, "utf8");

const oldFilter = `const list = useMemo(() => (data.fixtures ?? []).filter((f: any) => { const st = (() => { const s = new Date(f.kickoff).getTime(); const n = Date.now(); return n < s ? "UPCOMING" : (n > s + 5400000) ? "FINISHED" : "LIVE"; })(); if (scope === "live" && st !== "LIVE") return false; if (scope === "upcoming" && st !== "UPCOMING") return false; if (scope === "finished" && st !== "FINISHED") return false; return (f.home + f.away + f.league).toLowerCase().includes(q.toLowerCase()); }), [data, q, scope]);`;

const newFilter = `const list = useMemo(() => (data.fixtures ?? []).filter((f: any) => { const st = f.state || (() => { const s = new Date(f.kickoff).getTime(); const n = Date.now(); return n < s ? "UPCOMING" : (n > s + 5400000) ? "FINISHED" : "LIVE"; })(); if (scope === "live" && st !== "LIVE") return false; if (scope === "upcoming" && st !== "UPCOMING") return false; if (scope === "finished" && st !== "FINISHED") return false; return (f.home + f.away + f.league).toLowerCase().includes(q.toLowerCase()); }), [data, q, scope]);`;

if (t.includes(oldFilter)) t = t.replace(oldFilter, newFilter);

fs.writeFileSync(p, t, "utf8");
console.log("✓ FIXED page.tsx");
