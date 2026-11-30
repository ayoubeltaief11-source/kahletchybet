const fs = require("fs");
const p = "app/api/auth/login/route.ts";
let t = fs.readFileSync(p, "utf8");
const before = t;
t = t.replace(
  "const mustChange = (u as any).must_change_password === true;\n\n    return ok({ user: publicUser(u), mustChangePassword: mustChange });",
  "const mustChange = (u as any).must_change_password === true;\n    const promptShown = (u as any).password_prompt_shown === true;\n\n    return ok({ user: publicUser(u), mustChangePassword: mustChange, promptShown });"
);
if (t === before) { console.log("NO CHANGE (pattern not found)"); process.exit(1); }
fs.writeFileSync(p, t, "utf8");
console.log("FIXED " + p);
