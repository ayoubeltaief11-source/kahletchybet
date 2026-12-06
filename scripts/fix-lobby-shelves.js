const fs = require("fs");
const p = "app/casino/page.tsx";
let t = fs.readFileSync(p, "utf8");
let n = 0;

// 1) state للفلتر
if (t.indexOf("const [shelf,") < 0) {
  t = t.replace("const [onlyFav, setOnlyFav] = useState(false);",
    "const [onlyFav, setOnlyFav] = useState(false);\n  const [shelf, setShelf] = useState(\"all\");");
  n++;
}

// 2) دالة show + شريط الفلاتر قبل أول Row
if (t.indexOf("const show =") < 0) {
  t = t.replace("<Row title=\"Pitch Pulse League\"",
    "const show = (fam: string) => shelf === \"all\" || ((shelf === \"new\" || shelf === \"exclusive\") ? fam === \"new\" : shelf === fam);\r\n      <div className=\"tabs\" style={{ margin: \"8px 0 4px\" }}>\r\n        {([[\"all\",\"All\"],[\"new\",\"New\"],[\"exclusive\",\"Exclusive\"],[\"crash\",\"Crash\"],[\"slots\",\"Slots\"],[\"table\",\"Table\"],[\"instant\",\"Instant\"]]).map(function (o: any) { return <button key={o[0]} className={shelf === o[0] ? \"on\" : \"\"} onClick={function () { setShelf(o[0]); }}>{o[1]}</button>; })}\r\n      </div>\r\n      {show(\"new\")&&<Row title=\"Pitch Pulse League\"");
  n++;
}

// 3) ربط كل Row بفلتر family
const FAMMAP = {
  "Moon Rabbit Mint":"new", "Falcon Dunes":"new", "Atlas Skyfall":"new",
  "New Roulette":"table", "New Slots":"slots", "New Crash":"crash", "New Instant":"instant",
  "Live Crash":"crash", "Cluster Tumble":"slots", "Payline Reels":"slots", "Megaways":"slots",
  "Hold and Win":"slots", "Keno & Tower":"instant", "Instant Games":"instant", "Dice & Limbo":"instant",
  "Plinko":"instant", "Mines":"instant", "Sic Bo Tables":"table", "Baccarat Tables":"table",
  "Blackjack Tables":"table", "Roulette Tables":"table", "Classic Three Reels":"slots"
};
for (const title in FAMMAP) {
  const tag = "<Row title=\"" + title + "\"";
  if (t.indexOf(tag) >= 0 && t.indexOf("{show(\"" + FAMMAP[title] + "\")&&<Row title=\"" + title + "\"") < 0) {
    t = t.replace(tag, "{show(\"" + FAMMAP[title] + "\")&&<Row title=\"" + title + "\"");
    n++;
  }
}

// 4) إغلاق كل Row المشروط
const openCount = (t.match(/\{show\(/g) || []).length;
const closeCount = (t.match(/<\/Row>\}/g) || []).length;
if (closeCount < openCount) { t = t.replace(/<\/Row>/g, "</Row>}"); n++; }

fs.writeFileSync(p, t, "utf8");
console.log("APPLIED " + n + " edits | show()=" + openCount + " | closed=" + (t.match(/<\/Row>\}/g)||[]).length);
