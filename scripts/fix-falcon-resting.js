const fs = require("fs");
const p = "src/kb3/slots/falcon-dunes/FalconGame.tsx";
let t = fs.readFileSync(p, "utf8");
let ok = 0;

// 1) استيراد useLayoutEffect إن غاب
if (t.indexOf("useLayoutEffect") < 0) {
  t = t.replace(/import \{([^}]*)\} from "react";/, function (m, names) {
    if (names.indexOf("useLayoutEffect") >= 0) return m;
    return 'import {' + names.trim() + ', useLayoutEffect } from "react";';
  });
  ok++;
}

// 2) إضافة useLayoutEffect يثبت y:resting لكل reel بعد mount
if (t.indexOf("stripRefs.current.forEach(function (el, i)") < 0) {
  t = t.replace(
    /const resting = useCallback\(function \(i: number\) \{ return -FILL \* cellH\(i\); \}, \[cellH\]\);/,
    'const resting = useCallback(function (i: number) { return -FILL * cellH(i); }, [cellH]);\r\n  useLayoutEffect(function () { stripRefs.current.forEach(function (el, i) { if (el) gsap.set(el, { y: resting(i), filter: "none" }); }); }, [resting]);'
  );
  ok++;
}

fs.writeFileSync(p, t, "utf8");
console.log("APPLIED " + ok + " edits");
