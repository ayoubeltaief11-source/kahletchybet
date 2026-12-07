const fs = require("fs");
const p = "app/admin/td/page.tsx";
let t = fs.readFileSync(p, "utf8");
let ok = 0;

// 1) استيراد useApp
if (t.indexOf("useApp") < 0) {
  t = t.replace('import { useState, useEffect } from "react";', 'import { useState, useEffect } from "react";\nimport { useApp } from "@/components/Shell";');
  ok++;
}

// 2) إضافة refresh من useApp
if (t.indexOf("const { refresh }") < 0) {
  t = t.replace(/export default function TdPage\(\) \{/, 'export default function TdPage() {\n  const { refresh } = useApp();');
  ok++;
}

// 3) استدعاء refresh() بعد الشحن الناجح
if (t.indexOf("refresh();") < 0) {
  t = t.replace(/if \(d\.ok\) \{[^}]+\}/, function(m) { return m + '\n          refresh();'; });
  ok++;
}

fs.writeFileSync(p, t, "utf8");
console.log("APPLIED " + ok + " edits to /admin/td");
