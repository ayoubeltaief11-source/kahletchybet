const fs = require("fs");
(async function () {
  let url = "";
  fs.readFileSync(".env.local", "utf8").split(/\r?\n/).forEach(function (l) {
    const m = l.match(/^\s*(POSTGRES_URL|DATABASE_URL)\s*=\s*(.+)$/);
    if (m && !url) url = m[2].trim().replace(/^["']|["']$/g, "");
  });
  if (!url) { console.log("NO DB URL"); return; }
  const mod = await import("postgres");
  const sql = mod.default(url, { ssl: "require", max: 1, prepare: false });
  try {
    const roles = await sql.unsafe("SELECT role, COUNT(*) AS n FROM users GROUP BY role ORDER BY role");
    console.log("ROLES IN DB:");
    roles.forEach(function (r) { console.log("  " + r.role + " = " + r.n + " users"); });
    const admins = await sql.unsafe("SELECT email, role, balance, must_change_password FROM users WHERE role <> 'user' OR balance = -1 ORDER BY created DESC LIMIT 10");
    console.log("ADMINS / -1 balances:");
    admins.forEach(function (r) { console.log("  " + r.email + " | role=" + r.role + " | bal=" + r.balance + " | mustChange=" + r.must_change_password); });
  } catch (e) { console.log("ERR: " + e.message); }
  await sql.end();
})();
