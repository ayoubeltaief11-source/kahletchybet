const fs = require("fs");
const p = "app/casino/page.tsx";
let t = fs.readFileSync(p, "utf8");

// إزالة السطر الخاطئ من JSX
const wrongLine = /const show = \(fam: string\) => shelf === "all" \|\| \(\(shelf === "new" \|\| shelf === "exclusive"\) \? fam === "new" : shelf === fam\);\s*/;
t = t.replace(wrongLine, "");

// إضافة const show قبل return مباشرة
const returnPos = t.indexOf("return (");
if (returnPos > 0 && t.indexOf("const show = (fam: string)") < returnPos - 500) {
  t = t.slice(0, returnPos) + "  const show = (fam: string) => shelf === \"all\" || ((shelf === \"new\" || shelf === \"exclusive\") ? fam === \"new\" : shelf === fam);\n\n  " + t.slice(returnPos);
  console.log("✓ Moved const show before return");
} else {
  console.log("✗ Could not find return position");
}

fs.writeFileSync(p, t, "utf8");
