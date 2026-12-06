const fs = require("fs");
const p = "components/kb2/Row.tsx";
let t = fs.readFileSync(p, "utf8");
const before = t;
const oldBlock = "  const renderCover = () => {\r\n    // \u0627\u0633\u062a\u062e\u062f\u0627\u0645 GameCoverSvg \u062f\u0627\u0626\u0645\u0627 (\u0644\u0623\u0646\u0647 \u064a\u0648\u0641\u0631 \u0623\u063a\u0644\u0641\u0629 \u0627\u062d\u062a\u0631\u0627\u0641\u064a\u0629)\r\n    return <GameCover slug={slug || \"unknown\"} name={name} accent={accent} accent2={accent} family={family} maxWin={maxWin} />;\r\n  };";
const newBlock = "  const renderCover = () => {\r\n    if (cover) return cover;\r\n    return <GameCover slug={slug || \"unknown\"} name={name} accent={accent} accent2={accent} family={family} maxWin={maxWin} />;\r\n  };";
if (t.indexOf(oldBlock) >= 0) { t = t.replace(oldBlock, newBlock); }
else {
  const loose = t.match(/const renderCover = \(\) => \{[\s\S]*?\};/);
  if (loose) { t = t.replace(loose[0], "const renderCover = () => {\n    if (cover) return cover;\n    return <GameCover slug={slug || \"unknown\"} name={name} accent={accent} accent2={accent} family={family} maxWin={maxWin} />;\n  };"); }
  else { console.log("PATTERN NOT FOUND"); process.exit(1); }
}
if (t !== before) { fs.writeFileSync(p, t, "utf8"); console.log("FIXED components/kb2/Row.tsx"); } else { console.log("NO CHANGE"); }
