const fs = require("fs");
const BT = String.fromCharCode(96);
const p = "lib/schema.mjs";
let t = fs.readFileSync(p, "utf8");
const before = t;

const a = "banned BOOLEAN NOT NULL DEFAULT FALSE,";
if (t.indexOf("must_change_password") < 0) {
  if (t.indexOf(a) >= 0) { t = t.replace(a, a + "\r\n    must_change_password BOOLEAN NOT NULL DEFAULT FALSE,"); console.log("CREATE TABLE: column added"); }
  else console.log("PATTERN A NOT FOUND");
}

const b = "idx_sessions_user ON sessions(user_id)" + BT;
if (t.indexOf("ALTER TABLE users ADD COLUMN IF NOT EXISTS must_change_password") < 0) {
  if (t.indexOf(b) >= 0) {
    t = t.replace(b, b + ",\r\n  " + BT + "ALTER TABLE users ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN NOT NULL DEFAULT FALSE" + BT);
    console.log("ALTER statement added");
  } else console.log("PATTERN B NOT FOUND");
}

if (t !== before) { fs.writeFileSync(p, t, "utf8"); console.log("FIXED lib/schema.mjs"); } else console.log("NO CHANGE lib/schema.mjs");

const db = fs.readFileSync("lib/db.ts", "utf8").split(/\r?\n/);
console.log("--- norm() ---");
db.forEach(function (l, i) { if (l.indexOf("function norm") >= 0) { console.log("L" + (i + 1) + ": " + l.trim()); console.log("L" + (i + 2) + ": " + (db[i + 1] || "").trim()); } });
