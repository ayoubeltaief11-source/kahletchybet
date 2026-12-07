const fs = require("fs");
const p = "app/api/sports/route.ts";
let t = fs.readFileSync(p, "utf8");

// إصلاح: بناء الـparams بشكل صحيح بدون undefined
const old = `const smParams = scope === "upcoming" ? { include: "participants;league", date: new Date().toISOString().slice(0, 10) } 
        : scope === "finished" ? { include: "participants;league;scores", date: new Date().toISOString().slice(0, 10) }
        : { include: "participants;league;scores" };`;

const new_ = `const smParams: Record<string, string> = { include: "participants;league;scores" };
      if (scope === "upcoming" || scope === "finished") {
        smParams.include = scope === "upcoming" ? "participants;league" : "participants;league;scores";
        smParams.date = new Date().toISOString().slice(0, 10);
      }`;

if (t.includes(old)) {
  t = t.replace(old, new_);
  fs.writeFileSync(p, t, "utf8");
  console.log("✓ FIXED TypeScript error");
} else {
  console.log("✗ Pattern not found");
}
