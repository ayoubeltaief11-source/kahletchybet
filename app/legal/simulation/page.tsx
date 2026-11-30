"use client";
import { useApp } from "@/components/Shell";

const COPY = {
  ar: {
    title: "شفافية المحاكاة",
    note: "منصة kahlatchybet عرض تعليمي؛ وحدة TD الافتراضية ليس لها قيمة نقدية ولا يمكن شراؤها أو تحويلها أو سحبها.",
    s1h: "نتائج مولّدة على الخادم",
    s1p: "يتم توليد وتسوية كل جولة كازينو على الخادم ولا يقرر المتصفح النتائج أو يملك صلاحية الأرصدة.",
    s2h: "معاملات تعليمية قابلة للضبط",
    s2p: "لأغراض التدريس، يمكن ضبط سقف عائد صافي أسبوعي لكل حساب لإيضاح التباين وأفضلية الجهة المنظمة ضمن جلسة محاكاة دون أي أثر مالي حقيقي.",
    s3h: "سجل التدقيق",
    s3p: "تُسجَّل عمليات التمويل الإدارية وتغييرات المعاملات مع المنفّذ والهدف والوقت والتفاصيل في لوحة الإدارة.",
    s4h: "فصل صارم عن الأموال الحقيقية",
    s4p: "لا يوجد ربط بأي مزود دفع أو بنك أو عملة رقمية، ووحدة المحاكاة مقيدة بوضع العرض التجريبي فقط.",
    s5h: "ألعاب المزوّدين",
    s5p: "العناوين المقدّمة عبر مزوّد خارجي تعمل ضمن جلسة المزوّد بأرصدة تجريبية خاصة به.",
  },
  fr: {
    title: "Transparence de la simulation",
    note: "kahlatchybet est une démonstration éducative ; l'unité TD n'a aucune valeur monétaire.",
    s1h: "Résultats générés côté serveur",
    s1p: "Chaque manche est générée et réglée sur le serveur ; le navigateur ne décide pas des résultats.",
    s2h: "Paramètres pédagogiques configurables",
    s2p: "À des fins pédagogiques, un plafond hebdomadaire peut illustrer la variance et l'avantage maison sans impact financier réel.",
    s3h: "Journal d'audit",
    s3p: "Les actions administratives et modifications de paramètres sont tracées avec horodatage et détails.",
    s4h: "Séparation stricte de l'argent réel",
    s4p: "Aucun moyen de paiement réel n'est connecté ; le module reste verrouillé en mode simulation.",
    s5h: "Jeux fournisseurs",
    s5p: "Les titres externes s'exécutent dans la session du fournisseur avec ses crédits de démonstration.",
  },
  en: {
    title: "Simulation Transparency",
    note: "kahlatchybet is an educational demonstration. Virtual TD credits have no monetary value.",
    s1h: "Server-generated outcomes",
    s1p: "Every casino round is generated and settled on the server. The browser never decides results or holds authority over balances.",
    s2h: "Configurable teaching parameters",
    s2p: "For teaching purposes, a weekly net-return ceiling can illustrate variance and house edge within a bounded session with no real financial effect.",
    s3h: "Audit trail",
    s3p: "Administrative funding actions and parameter updates are recorded with actor, target, timestamp, and detail in the admin console.",
    s4h: "Hard separation from real money",
    s4p: "No payment provider, bank, or crypto service is connected, and the module remains locked to simulation mode.",
    s5h: "Provider games",
    s5p: "External provider titles run inside the provider session with provider demo credits.",
  },
} as const;

export default function SimulationPolicy() {
  const { lang } = useApp();
  const c = COPY[lang] ?? COPY.en;
  return (
    <div className="card pad col" style={{ maxWidth: 860, margin: "0 auto" }}>
      <div className="bt wrap"><h1 className="h2" style={{ margin: 0 }}>{c.title}</h1><span className="kb-demobadge">DEMO</span></div>
      <div className="note g">{c.note}</div>
      <h3 className="h3">{c.s1h}</h3><p className="xs dim">{c.s1p}</p>
      <h3 className="h3">{c.s2h}</h3><p className="xs dim">{c.s2p}</p>
      <h3 className="h3">{c.s3h}</h3><p className="xs dim">{c.s3p}</p>
      <h3 className="h3">{c.s4h}</h3><p className="xs dim">{c.s4p}</p>
      <h3 className="h3">{c.s5h}</h3><p className="xs dim">{c.s5p}</p>
    </div>
  );
}
