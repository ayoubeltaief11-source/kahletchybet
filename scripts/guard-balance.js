const fs = require("fs");
const ctx = fs.readFileSync("lib/balance-context.tsx", "utf8");
let bad = [];
if (!/setBalance\(data\.balance\)/.test(ctx)) bad.push("fetchBalance does not store balance");
if (!/kind: d < 0 \? "bet" : "win"/.test(ctx)) bad.push("updateBalance not sign-aware");

const walk = (dir, out=[]) => {
  fs.readdirSync(dir, {withFileTypes:true}).forEach(e => {
    const p = dir + "/" + e.name;
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith(".tsx")) out.push(p);
  });
  return out;
};

const files = walk("src/kb3");
files.forEach(p => {
  const t = fs.readFileSync(p, "utf8");
  if (/setBal\(me\.balance\)/.test(t)) bad.push("mount-sync leak in " + p);
});

if (bad.length) {
  console.log("GUARD FAIL:\n" + bad.join("\n"));
  process.exit(1);
}
console.log("GUARD PASS: balance pipeline safe");
