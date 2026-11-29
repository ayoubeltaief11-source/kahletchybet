const fs = require("fs");
(async function () {
  let url = "";
  fs.readFileSync(".env.local", "utf8").split(/\r?\n/).forEach(function (l) {
    const m = l.match(/^\s*(POSTGRES_URL|DATABASE_URL)\s*=\s*(.+)$/);
    if (m && !url) url = m[2].trim().replace(/^["']|["']$/g, "");
  });
  if (!url) { console.log("NO DB URL"); process.exit(1); }
  const mod = await import("postgres");
  const sql = mod.default(url, { ssl: "require", max: 1, prepare: false });
  const out = { exportedAt: new Date().toISOString(), tables: {} };
  for (const t of ["users", "sessions", "ledger", "bets", "games", "settings"]) {
    try { const r = await sql.unsafe("SELECT * FROM " + t); out.tables[t] = r; console.log(t + " = " + r.length + " rows"); }
    catch (e) { console.log(t + " skipped: " + e.message); }
  }
  const p = "C:\\Users\\jqck\\Desktop\\kb-db-export-" + Date.now() + ".json";
  fs.writeFileSync(p, JSON.stringify(out), "utf8");
  console.log("SAVED: " + p);
  console.log("SIZE KB: " + Math.round(fs.statSync(p).size / 1024));
  await sql.end();
})().catch(function (e) { console.log("EXPORT ERROR: " + e.message); process.exit(1); });
