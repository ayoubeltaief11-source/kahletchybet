const fs = require("fs");
const BT = String.fromCharCode(96);
let n = 0;
function patch(p, pairs) {
  if (!fs.existsSync(p)) { console.log("MISSING " + p); return; }
  let t = fs.readFileSync(p, "utf8");
  const before = t;
  pairs.forEach(function (pr) {
    if (t.indexOf(pr[0]) < 0) { console.log("PATTERN NOT FOUND in " + p + " -> " + pr[0].slice(0, 60)); return; }
    t = t.split(pr[0]).join(pr[1]);
  });
  if (t !== before) { fs.writeFileSync(p, t, "utf8"); n++; console.log("FIXED " + p); }
}

patch("lib/schema.mjs", [
  ["    banned BOOLEAN NOT NULL DEFAULT FALSE,\n    created BIGINT NOT NULL",
   "    banned BOOLEAN NOT NULL DEFAULT FALSE,\n    must_change_password BOOLEAN NOT NULL DEFAULT FALSE,\n    created BIGINT NOT NULL"],
  ["  " + BT + "CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id)" + BT + "\n];",
   "  " + BT + "CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id)" + BT + ",\n  " + BT + "ALTER TABLE users ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN NOT NULL DEFAULT FALSE" + BT + "\n];"]
]);

patch("lib/db.ts", [
  ["INSERT INTO users (id,email,name,password,role,avatar,balance,banned,created) VALUES (${u.id},${u.email},${u.name},${u.password},${u.role},${u.avatar},${u.balance},${u.banned},${u.created})",
   "INSERT INTO users (id,email,name,password,role,avatar,balance,banned,must_change_password,created) VALUES (${u.id},${u.email},${u.name},${u.password},${u.role},${u.avatar},${u.balance},${u.banned},${u.must_change_password === true},${u.created})"],
  ["UPDATE users SET name=${n.name}, avatar=${n.avatar}, role=${n.role}, banned=${n.banned}, balance=${n.balance} WHERE id=${id}",
   "UPDATE users SET name=${n.name}, avatar=${n.avatar}, role=${n.role}, banned=${n.banned}, balance=${n.balance}, password=${n.password}, must_change_password=${n.must_change_password === true} WHERE id=${id}"]
]);

patch("app/api/auth/login/route.ts", [
  ["const mustChange = (u as any).must_change_password === true || (u as any).must_change_password === undefined;",
   "const mustChange = (u as any).must_change_password === true;"]
]);

patch("app/login/page.tsx", [
  ['    refresh(); toast("Welcome back, " + d.user.name, "j"); router.push("/dashboard"); router.refresh();',
   '    refresh();\n    toast("Welcome back, " + d.user.name, "j");\n    window.location.assign(d.mustChangePassword === true ? "/change-password" : "/dashboard");']
]);

console.log("FILES CHANGED: " + n);
console.log("--- norm() in db.ts (verification) ---");
const db = fs.readFileSync("lib/db.ts", "utf8").split("\n");
db.forEach(function (l, i) { if (l.indexOf("function norm") >= 0) { console.log("L" + (i + 1) + ": " + l.trim()); console.log("L" + (i + 2) + ": " + (db[i + 1] || "").trim()); } });
