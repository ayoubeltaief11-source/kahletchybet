"use client";
import { useApp } from "@/components/Shell";

const COPY = {
  ar: {
    title: "دليل التكاملات",
    note: "جميع المفاتيح السرية تُخزَّن كمتغيرات بيئة على الخادم فقط ولا تُعرض في المتصفح.",
    cols: ["الخدمة", "المتغير", "الغرض", "التكلفة", "التسجيل", "التوثيق"],
    reg: "تسجيل",
    docs: "توثيق",
    secTitle: "تنبيه أمني",
    secText: "إذا تم مشاركة مفتاح نصياً في أي وقت أثناء الإعداد، يجب إلغاؤه فوراً من لوحة المزوّد وتوليد بديل داخل متغيرات البيئة.",
    addTitle: "إضافة لعبة كازينو",
    steps: [
      "احصل على رابط التشغيل ومعرف اللعبة والصورة والنطاقات المسموحة من المزوّد المرخص.",
      "سجّل الدخول كمسؤول وافتح لوحة الإدارة لإضافة اللعبة.",
      "أدخل البيانات واضبط الحالة على connected ثم احفظ لتظهر في الردهة.",
      "يتحقق مسار التشغيل من رابط HTTPS والنطاق المسموح قبل فتح الجلسة التجريبية.",
    ],
  },
  fr: {
    title: "Guide d'intégration",
    note: "Chaque secret est une variable d'environnement côté serveur uniquement.",
    cols: ["Service", "Variable", "Objectif", "Coût", "Inscription", "Docs"],
    reg: "S'inscrire",
    docs: "Docs",
    secTitle: "Avis de sécurité",
    secText: "Si une clé a été partagée en clair lors de la configuration, révoquez-la et remplacez-la dans les variables d'environnement.",
    addTitle: "Ajouter un jeu de casino",
    steps: [
      "Récupérez l'URL de lancement, l'ID du jeu, la miniature et les domaines autorisés.",
      "Connectez-vous en tant qu'administrateur et ouvrez la console d'administration.",
      "Renseignez les champs, définissez l'état sur connected et enregistrez.",
      "La route de lancement vérifie l'URL HTTPS et la liste des domaines avant l'ouverture.",
    ],
  },
  en: {
    title: "Integration guide",
    note: "Every secret is a server-side environment variable only.",
    cols: ["Service", "Variable", "Purpose", "Cost", "Register", "Docs"],
    reg: "Register",
    docs: "Docs",
    secTitle: "Security notice",
    secText: "If a key was shared in plain text during setup, revoke it in the provider dashboard and replace it in environment variables.",
    addTitle: "Adding a casino game",
    steps: [
      "Obtain the launch URL, game ID, thumbnail URL and allowed domains from your licensed provider.",
      "Sign in as administrator and open the admin console to add the game.",
      "Paste the values, set status to connected, and save to activate in the lobby.",
      "The launch route validates the HTTPS URL and allowed domains before opening the demo session.",
    ],
  },
} as const;

export default function Integrations() {
  const { lang } = useApp();
  const c = COPY[lang] ?? COPY.en;
  const rows = [
    ["API-Football", "Server-side only", "Fixtures, live scores, match odds", "Rate limited", "https://dashboard.api-football.com/", "https://www.api-football.com/documentation-v3"],
    ["The Odds API", "Server-side only", "Basketball, tennis, baseball, hockey, MMA, esports", "Rate limited", "https://the-odds-api.com/#get-access", "https://the-odds-api.com/liveapi/guides/v4/"],
    ["PostgreSQL (Neon)", "POSTGRES_URL", "Accounts, ledger, bets and catalogue", "Free tier", "https://neon.tech", "https://neon.tech/docs"],
    ["Casino aggregator", "CASINO_AGGREGATOR_KEY", "Licensed game launch URLs and thumbnails", "Provider agreement", "https://gamedistribution.com", "https://docs.hub88.io/"],
  ];
  return (
    <div className="card pad col" style={{ maxWidth: 980, margin: "0 auto" }}>
      <div className="bt wrap"><h1 className="h2" style={{ margin: 0 }}>{c.title}</h1><span className="kb-demobadge">DEMO</span></div>
      <div className="note g">{c.note}</div>
      <div className="scroll">
        <table className="tbl">
          <thead><tr>{c.cols.map((col, i) => <th key={i}>{col}</th>)}</tr></thead>
          <tbody>{rows.map(r => (
            <tr key={r[0]}>
              <td><b className="xs">{r[0]}</b></td>
              <td className="mono xxs">{r[1]}</td>
              <td className="xs dim">{r[2]}</td>
              <td className="xs">{r[3]}</td>
              <td className="xs"><a href={r[4]} target="_blank" rel="noreferrer" style={{ color: "var(--gold-hi)" }}>{c.reg}</a></td>
              <td className="xs"><a href={r[5]} target="_blank" rel="noreferrer" style={{ color: "var(--jade)" }}>{c.docs}</a></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <h3 className="h3">{c.secTitle}</h3><p className="xs dim">{c.secText}</p>
      <h3 className="h3">{c.addTitle}</h3>
      <ol className="xs dim" style={{ lineHeight: 2.1, paddingInlineStart: 22 }}>
        {c.steps.map((st, i) => <li key={i}>{st}</li>)}
      </ol>
    </div>
  );
}
