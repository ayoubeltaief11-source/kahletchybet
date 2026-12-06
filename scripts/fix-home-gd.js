const fs = require("fs");
const p = "app/page.tsx";
let t = fs.readFileSync(p, "utf8");

// 1) حذف قسم GameDistribution (السطور 57-62)
t = t.replace(/<section>\s*<div className="bt wrap mb">\s*<h2 className="h2" style=\{\{ margin: 0 \}\}><Icon name="casino" \/>\{tr\(lang, "casino"\)\}<\/h2>\s*<Link href="\/casino" className="btn o s">Open lobby[^<]*<\/Link>\s*<\/div>\s*<div className="grid g4">\{games\.map\(g => <GameTile key=\{g\.id\} game=\{g\} \/>\)\}<\/div>\s*<\/section>/, "");

// 2) إصلاح أيقونات الرياضة: إضافة أبعاد ثابتة 32x32
t = t.replace(/<Icon name=\{s\.icon\} \/>/g, '<Icon name={s.icon} size={32} />');

// 3) إصلاح أيقونات الكازينو: إضافة أبعاد ثابتة 32x32
t = t.replace(/<Icon name=\{c\.glyph\} \/>/g, '<Icon name={c.glyph} size={32} />');

// 4) حذف import GameTile (لم يعد مستخدماً)
t = t.replace(/import GameTile from "@\/components\/GameTile";\n/, "");

fs.writeFileSync(p, t, "utf8");
console.log("✓ Removed GameDistribution section + fixed icon sizes");
