"use client";
import { useApp } from "@/components/Shell";

const COPY = {
  ar: {
    title: "اللعب المسؤول والتوعية",
    note: "هذه المنصة محاكاة تعليمية ولا تقبل أو تصرف أموالاً حقيقية ولا توجد أي مكاسب أو خسائر مالية فعلية.",
    s1h: "لماذا وُجدت هذه الصفحة",
    s1p: "منتجات المراهنات تحمل مخاطر حقيقية. يعرض هذا المشروع أنماط واجهة للدراسة فقط مع إزالة أي آلية مالية حقيقية.",
    s2h: "عادات صحية",
    items: [
      "تعامل مع النتائج المحاكاة كرياضيات واحتمالات وليس كتوقع لنجاح مراهنات حقيقية.",
      "كل لعبة تجارية تتضمن أفضلية للجهة المنظمة على المدى الطويل.",
      "خذ فترات راحة ولا تطارد الخسائر حتى مع الأرصدة الافتراضية.",
      "لا تفترض أن تجربة المحاكاة تعادل المراهنة بأموال حقيقية.",
    ],
    s3h: "إذا أثّر القمار عليك أو على شخص تعرفه",
    s3p: "تواصل مع جهة صحية مختصة أو خدمة دعم معتمدة. في تونس، يمكنك التحدث مع مختص طبي أو مرفق صحة عمومية للإرشاد.",
    s4h: "الحد العمري",
    s4p: "للبالغين 18 عاماً فأكثر فقط، بما في ذلك محتوى المحاكاة.",
  },
  fr: {
    title: "Jeu responsable",
    note: "Cette plateforme est une simulation éducative sans argent réel ni gain ou perte financière.",
    s1h: "Pourquoi cette page existe",
    s1p: "Les jeux d'argent comportent des risques réels. Ce projet illustre des interfaces à des fins d'étude uniquement.",
    s2h: "Habitudes saines",
    items: [
      "Considérez les résultats simulés comme des mathématiques, jamais comme une prédiction réelle.",
      "Chaque jeu commercial comporte un avantage mathématique de la maison sur le long terme.",
      "Faites des pauses et ne cherchez jamais à rattraper des pertes.",
      "Ne transposez pas une simulation vers de l'argent réel en espérant les mêmes résultats.",
    ],
    s3h: "Besoin d'aide",
    s3p: "Contactez un service de santé ou d'aide reconnu. En Tunisie, consultez un professionnel de santé ou un service public de santé.",
    s4h: "Restriction d'âge",
    s4p: "Réservé aux 18 ans et plus, y compris pour le contenu de simulation.",
  },
  en: {
    title: "Responsible Play",
    note: "This platform is a simulation. It never accepts or pays real money. Nothing here can be won or lost financially.",
    s1h: "Why this page exists",
    s1p: "Gambling products carry real risk of harm. This project demonstrates interface patterns for study only.",
    s2h: "Healthy habits",
    items: [
      "Treat simulated outcomes as mathematics, never as a prediction of real betting success.",
      "Every commercial game carries a house edge over the long run.",
      "Take breaks and never chase losses, even with virtual credits.",
      "Do not treat simulation results as indicative of real-money play.",
    ],
    s3h: "If gambling affects you or someone you know",
    s3p: "Contact a local health service or recognised support organisation. In Tunisia, speak with a medical professional or public health service.",
    s4h: "Age restriction",
    s4p: "18+ only, including for simulation content.",
  },
} as const;

export default function Responsible() {
  const { lang } = useApp();
  const c = COPY[lang] ?? COPY.en;
  return (
    <div className="card pad col" style={{ maxWidth: 860, margin: "0 auto" }}>
      <div className="bt wrap"><h1 className="h2" style={{ margin: 0 }}>{c.title}</h1><span className="kb-demobadge">DEMO</span></div>
      <div className="note g">{c.note}</div>
      <h3 className="h3">{c.s1h}</h3><p className="xs dim">{c.s1p}</p>
      <h3 className="h3">{c.s2h}</h3>
      <ul className="xs dim" style={{ lineHeight: 2.1, paddingInlineStart: 22 }}>
        {c.items.map((it, i) => <li key={i}>{it}</li>)}
      </ul>
      <h3 className="h3">{c.s3h}</h3><p className="xs dim">{c.s3p}</p>
      <h3 className="h3">{c.s4h}</h3><p className="xs dim">{c.s4p}</p>
    </div>
  );
}
