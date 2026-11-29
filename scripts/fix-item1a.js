const fs = require("fs");
const BT = String.fromCharCode(96);
let n = 0;
function patch(p, pairs) {
  let t = fs.readFileSync(p, "utf8");
  const before = t;
  pairs.forEach(function (pr) {
    if (t.indexOf(pr[0]) < 0) { console.log("NOT FOUND in " + p + " -> " + pr[0].slice(0, 70)); return; }
    t = t.split(pr[0]).join(pr[1]);
  });
  if (t !== before) { fs.writeFileSync(p, t, "utf8"); n++; console.log("FIXED " + p); }
}

patch("lib/schema.mjs", [
  ["must_change_password BOOLEAN NOT NULL DEFAULT FALSE,",
   "must_change_password BOOLEAN NOT NULL DEFAULT FALSE,\r\n    password_prompt_shown BOOLEAN NOT NULL DEFAULT FALSE,"],
  ["ALTER TABLE users ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN NOT NULL DEFAULT FALSE" + BT,
   "ALTER TABLE users ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN NOT NULL DEFAULT FALSE" + BT + ",\r\n  " + BT + "ALTER TABLE users ADD COLUMN IF NOT EXISTS password_prompt_shown BOOLEAN NOT NULL DEFAULT FALSE" + BT]
]);

patch("lib/db.ts", [
  ["must_change_password: boolean; created: number; }",
   "must_change_password: boolean; password_prompt_shown?: boolean; created: number; }"],
  ["INSERT INTO users (id,email,name,password,role,avatar,balance,banned,must_change_password,created) VALUES (${u.id},${u.email},${u.name},${u.password},${u.role},${u.avatar},${u.balance},${u.banned},${u.must_change_password === true},${u.created})",
   "INSERT INTO users (id,email,name,password,role,avatar,balance,banned,must_change_password,password_prompt_shown,created) VALUES (${u.id},${u.email},${u.name},${u.password},${u.role},${u.avatar},${u.balance},${u.banned},${u.must_change_password === true},${u.password_prompt_shown === true},${u.created})"],
  ["must_change_password=${n.must_change_password === true} WHERE id=${id}",
   "must_change_password=${n.must_change_password === true}, password_prompt_shown=${n.password_prompt_shown === true} WHERE id=${id}"]
]);

patch("app/api/auth/change-password/route.ts", [
  ["await db.patchUser(user.id, { password: hashed } as any);",
   "await db.patchUser(user.id, { password: hashed, must_change_password: false, password_prompt_shown: true } as any);"]
]);

console.log("FILES CHANGED: " + n);
