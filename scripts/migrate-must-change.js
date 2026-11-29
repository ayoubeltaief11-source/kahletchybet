const fs = require("fs");
(async function () {
  const env = fs.readFileSync(".env.local", "utf8");
  let url = "";
  env.split(/\r?\n/).forEach(function (l) {
    const m = l.match(/^\s*(POSTGRES_URL|DATABASE_URL)\s*=\s*(.+)$/);
    if (m && !url) url = m[2].trim().replace(/^["']|["']$/g, "");
  });
  if (!url) { console.log("NO DATABASE URL - file mode, nothing to migrate"); return; }
  const mod = await import("postgres");
  const sql = mod.default(url, { ssl: "require", max: 1, idle_timeout: 10 });
  await sql.unsafe("ALTER TABLE users ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN NOT NULL DEFAULT FALSE");
  const cols = await sql.unsafe("SELECT column_name FROM information_schema.columns WHERE table_name = 'users' ORDER BY ordinal_position");
  console.log("users columns: " + cols.map(function (c) { return c.column_name; }).join(", "));
  const n = await sql.unsafe("SELECT COUNT(*) AS n FROM users WHERE must_change_password = TRUE");
  console.log("accounts flagged for password change: " + n[0].n);
  await sql.end();
})().catch(function (e) { console.log("MIGRATION ERROR: " + e.message); process.exit(1); });
