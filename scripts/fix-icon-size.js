const fs = require("fs");
const p = "components/Icon.tsx";
let t = fs.readFileSync(p, "utf8");

// تحديث type P ليقبل size
t = t.replace(/type P = \{ name: string; className\?: string \};/, 'type P = { name: string; className?: string; size?: number };');

// تحديث الـreturn ليستخدم size
t = t.replace(/<svg width="24" height="24"/, '<svg width={size || 24} height={size || 24}');

fs.writeFileSync(p, t, "utf8");
console.log("✓ Icon now accepts size prop");
