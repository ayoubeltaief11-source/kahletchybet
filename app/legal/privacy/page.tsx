"use client";
import { useApp } from "@/components/Shell";

const COPY = {
  ar: {
    title: "سياسة الخصوصية",
    s1h: "البيانات التي نخزّنها",
    s1p: "اسم الحساب، البريد الإلكتروني، تجزئة كلمة المرور عبر scrypt، الرصيد الافتراضي، سجلات الرهانات، ودفتر المعاملات في قاعدة البيانات المهيأة.",
    s2h: "البيانات التي لا نجمعها أبداً",
    s2p: "لا نجمع بيانات دفع أو وثائق هوية أو تتبع موقع جغرافي أو معرفات إعلانية أو تحليلات طرف ثالث.",
    s3h: "ملفات تعريف الارتباط (Cookies)",
    s3p: "ملف جلسة httpOnly واحد يحافظ على تسجيل الدخول عبر رمز عشوائي يُخزَّن بصيغة SHA-256، وتُحفظ لغة الواجهة محلياً في المتصفح.",
    s4h: "استدعاءات المزوّدين من الخادم",
    s4p: "تُنفَّذ طلبات البيانات الرياضية من الخادم ولا تصل مفاتيح المزوّدين إلى المتصفح مطلقاً.",
    s5h: "تحكمك وحسابك",
    s5p: "يمكن للمسؤول تعليق أو إزالة حساب من لوحة الإدارة، ولا تُخزَّن كلمات المرور كنص صريح ولا يمكن استعادتها.",
  },
  fr: {
    title: "Politique de confidentialité",
    s1h: "Données enregistrées",
    s1p: "Nom du compte, e-mail, empreinte scrypt du mot de passe, solde virtuel, paris et journal des transactions dans la base configurée.",
    s2h: "Données jamais collectées",
    s2p: "Aucune donnée de paiement, pièce d'identité, géolocalisation, identifiant publicitaire ou suivi tiers.",
    s3h: "Cookies",
    s3p: "Un cookie de session httpOnly conserve la connexion via un jeton haché SHA-256. La langue est enregistrée localement.",
    s4h: "Appels côté serveur",
    s4p: "Les requêtes sportives passent par le serveur ; les clés API ne sont jamais exposées au navigateur.",
    s5h: "Votre contrôle",
    s5p: "Un administrateur peut suspendre ou supprimer un compte depuis la console. Aucun mot de passe n'est stocké en clair.",
  },
  en: {
    title: "Privacy Policy",
    s1h: "Data we store",
    s1p: "Account name, email, a scrypt password hash, virtual balance, bet records and a transaction ledger in the configured database.",
    s2h: "Data we never collect",
    s2p: "No payment details, no identity documents, no location tracking, no advertising identifiers, no third-party analytics.",
    s3h: "Cookies",
    s3p: "A single httpOnly session cookie keeps you signed in via a SHA-256 hashed token. Language preference is stored in your browser.",
    s4h: "Server-side provider calls",
    s4p: "Sports requests are made from the server. Provider keys never reach the browser.",
    s5h: "Your control",
    s5p: "An administrator can suspend or remove an account from the console. Passwords are never stored in plain text.",
  },
} as const;

export default function Privacy() {
  const { lang } = useApp();
  const c = COPY[lang] ?? COPY.en;
  return (
    <div className="card pad col" style={{ maxWidth: 860, margin: "0 auto" }}>
      <div className="bt wrap"><h1 className="h2" style={{ margin: 0 }}>{c.title}</h1><span className="kb-demobadge">DEMO</span></div>
      <h3 className="h3">{c.s1h}</h3><p className="xs dim">{c.s1p}</p>
      <h3 className="h3">{c.s2h}</h3><p className="xs dim">{c.s2p}</p>
      <h3 className="h3">{c.s3h}</h3><p className="xs dim">{c.s3p}</p>
      <h3 className="h3">{c.s4h}</h3><p className="xs dim">{c.s4p}</p>
      <h3 className="h3">{c.s5h}</h3><p className="xs dim">{c.s5p}</p>
    </div>
  );
}
