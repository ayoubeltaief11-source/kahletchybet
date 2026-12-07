const fs = require("fs");
const p = "app/admin/td/page.tsx";
let t = fs.readFileSync(p, "utf8");
const before = t;
t = t.replace("const { me, toast } = useApp();", "const { me, toast, refresh } = useApp();");
if (t !== before) {
  fs.writeFileSync(p, t, "utf8");
  console.log("OK: added refresh to useApp destructure");
} else {
  console.log("NOT FOUND");
}
