const fs = require("fs");
const p = "components/Icon.tsx";
let t = fs.readFileSync(p, "utf8");

const oldReturn = `export default function Icon({ name, className }: P) {
  const d = paths[name] ?? paths.info;
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d={d} />
    </svg>
  );
}`;

const newReturn = `export default function Icon({ name, className, size }: P) {
  const d = paths[name] ?? paths.info;
  const s = size ?? 24;
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d={d} />
    </svg>
  );
}`;

if (t.includes(oldReturn)) {
  t = t.replace(oldReturn, newReturn);
  fs.writeFileSync(p, t, "utf8");
  console.log("✓ Icon now uses size prop with default 24");
} else {
  console.log("✗ Pattern not found");
  const lines = t.split("\n");
  lines.forEach((l, i) => { if (l.includes("export default function Icon")) console.log("L" + (i+1) + ": " + l.trim()); });
}
