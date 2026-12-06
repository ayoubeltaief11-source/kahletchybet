const fs = require("fs");
const p = "components/Icon.tsx";
let t = fs.readFileSync(p, "utf8");

// استخدام regex مرن لمطابقة الدالة
const regex = /export default function Icon\(\{ name, className \}: P\) \{[\s\S]*?<svg viewBox="0 0 24 24"[\s\S]*?<\/svg>[\s\S]*?\}/;

const replacement = `export default function Icon({ name, className, size }: P) {
  const d = paths[name] ?? paths.info;
  const s = size ?? 24;
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d={d} />
    </svg>
  );
}`;

if (regex.test(t)) {
  t = t.replace(regex, replacement);
  fs.writeFileSync(p, t, "utf8");
  console.log("✓ Icon.tsx updated with size prop");
} else {
  console.log("✗ Regex did not match");
}
