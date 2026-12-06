const fs = require("fs");
const p = "app/wallet/page.tsx";
let t = fs.readFileSync(p, "utf8");

// إصلاح سطر الرصيد الرئيسي: عرض Unlimited للأدمن، وإزالة TD المكرر
t = t.replace(
  /<div className="h1" style=\{\{ marginTop: 6 \}\}>\{fmt\(me\.balance\)\} TD<\/div>/,
  '<div className="h1" style={{ marginTop: 6 }}>{me.role === "admin" ? "Unlimited" : fmt(me.balance)}</div>'
);

fs.writeFileSync(p, t, "utf8");
console.log("✓ Wallet: show Unlimited for admin, fix TD duplication");
