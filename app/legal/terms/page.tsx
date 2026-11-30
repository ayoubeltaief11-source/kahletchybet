"use client";
import { useApp } from "@/components/Shell";

const COPY = {
  ar: {
    title: "شروط الخدمة",
    intro: "منصة kahlatchybet (مشروع kahlatchyBET) هي منصة عرض تعليمية وتجريبية، وليست مشغلاً للمراهنات ولا تقبل رهانات ذات قيمة مالية.",
    s1h: "1. طبيعة الخدمة",
    s1p: "جميع الأرصدة والرهانات وحركات الائتمان محاكاة بالكامل. وحدة TD الافتراضية ليس لها قيمة نقدية ولا يمكن شراؤها أو تحويلها أو استبدالها أو سحبها بأموال حقيقية.",
    s2h: "2. لا يوجد قمار بأموال حقيقية",
    s2p: "لا يوجد أي مزود دفع أو بنك أو شبكة بطاقات أو خدمة عملات رقمية مرتبط بالمنصة، ولا يتم قبول أو صرف أي أموال حقيقية.",
    s3h: "3. الأهلية والاستخدام",
    s3p: "مخصصة للبالغين بعمر 18 عاماً فأكثر لأغراض التعليم والمراجعة التقنية فقط.",
    s4h: "4. بيانات الطرف الثالث",
    s4p: "عند توفر مفتاح مزود بيانات، يتم جلب المباريات والأسعار من المصدر المعتمد مع توضيح مصدرها دون اختلاق نتائج أو أسعار.",
    s5h: "5. تكامل الألعاب",
    s5p: "عناوين الكازينو هي عناصر كتالوج تعليمي، ولا يتم تضمين أي لعبة غير مرخصة.",
    s6h: "6. المسؤولية",
    s6p: "تُقدّم المنصة كما هي لأغراض الشرح والتقييم، ويتطلب التشغيل التجاري الفعلي استيفاء التراخيص النظامية في كل سوق.",
  },
  fr: {
    title: "Conditions d'utilisation",
    intro: "kahlatchybet (projet kahlatchyBET) est une démonstration logicielle éducative. Ce n'est pas un opérateur de jeux d'argent.",
    s1h: "1. Nature du service",
    s1p: "Tous les soldes, mises et mouvements sont simulés. L'unité TD virtuelle n'a aucune valeur monétaire et ne peut être achetée, transférée ou encaissée.",
    s2h: "2. Aucun jeu en argent réel",
    s2p: "Aucun prestataire de paiement, banque ou service de cryptomonnaie n'est connecté. Aucun fonds réel n'est accepté ou versé.",
    s3h: "3. Éligibilité",
    s3p: "Destiné aux personnes âgées de 18 ans et plus à des fins éducatives et d'évaluation uniquement.",
    s4h: "4. Données tierces",
    s4p: "Lorsqu'une clé fournisseur est configurée, les matchs et cotes proviennent de la source indiquée sans invention de résultats.",
    s5h: "5. Intégration des jeux",
    s5p: "Les titres de casino font partie d'un catalogue de simulation éducative.",
    s6h: "6. Responsabilité",
    s6p: "Fourni en l'état à des fins pédagogiques. Toute exploitation commerciale requiert les licences appropriées.",
  },
  en: {
    title: "Terms of Service",
    intro: "kahlatchybet (project kahlatchyBET) is an educational software demonstration. It is not a gambling operator and does not accept wagers of value.",
    s1h: "1. Nature of the service",
    s1p: "All balances, stakes, and credit movements are simulated. The virtual credit TD has no monetary value, cannot be purchased, transferred, exchanged or redeemed.",
    s2h: "2. No real-money gambling",
    s2p: "No payment provider, bank, card network or cryptocurrency service is connected. Nothing in this application accepts or pays out real funds.",
    s3h: "3. Eligibility",
    s3p: "Intended for adults aged 18 or over, for educational and portfolio review purposes only.",
    s4h: "4. Third-party data",
    s4p: "Where a provider key is configured, fixture and price information is retrieved from that provider under its own terms with its source label.",
    s5h: "5. Game integrations",
    s5p: "Casino titles are catalogue entries for educational simulation. No unlicensed game is embedded.",
    s6h: "6. Liability",
    s6p: "Provided as is for teaching and evaluation, without warranty. Commercial real-money operation requires licensing in each target market.",
  },
} as const;

export default function Terms() {
  const { lang } = useApp();
  const c = COPY[lang] ?? COPY.en;
  return (
    <div className="card pad col" style={{ maxWidth: 860, margin: "0 auto" }}>
      <div className="bt wrap">
        <h1 className="h2" style={{ margin: 0 }}>{c.title}</h1>
        <span className="kb-demobadge">DEMO</span>
      </div>
      <p className="dim">{c.intro}</p>
      <h3 className="h3">{c.s1h}</h3>
      <p className="xs dim">{c.s1p}</p>
      <h3 className="h3">{c.s2h}</h3>
      <p className="xs dim">{c.s2p}</p>
      <h3 className="h3">{c.s3h}</h3>
      <p className="xs dim">{c.s3p}</p>
      <h3 className="h3">{c.s4h}</h3>
      <p className="xs dim">{c.s4p}</p>
      <h3 className="h3">{c.s5h}</h3>
      <p className="xs dim">{c.s5p}</p>
      <h3 className="h3">{c.s6h}</h3>
      <p className="xs dim">{c.s6p}</p>
    </div>
  );
}
