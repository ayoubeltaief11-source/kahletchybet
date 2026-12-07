const fs = require("fs");
const p = "app/api/sports/route.ts";
let t = fs.readFileSync(p, "utf8");

// إضافة type annotation لـ fixtures
t = t.replace(/let fixtures = sm\.data\.map/, 'let fixtures: any[] = sm.data.map');

fs.writeFileSync(p, t, "utf8");
console.log("✓ FIXED TypeScript: added any[] type to fixtures");
