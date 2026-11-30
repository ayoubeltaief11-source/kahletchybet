"use client";
import Link from "next/link";
import { useApp } from "@/components/Shell";

const COPY = {
  ar: {
    title: "هذه الصفحة غير موجودة",
    desc: "المسار المطلوب غير متاح. يمكنك العودة إلى الرئيسية أو فتح الكازينو أو قسم الرياضة.",
    home: "الرئيسية",
    casino: "الكازينو",
    sports: "الرياضة",
  },
  fr: {
    title: "Page introuvable",
    desc: "L'itinéraire demandé n'existe pas. Revenez à l'accueil ou ouvrez le casino ou le sport.",
    home: "Accueil",
    casino: "Casino",
    sports: "Sport",
  },
  en: {
    title: "This page is off the board",
    desc: "The route you requested does not exist. Return to the lobby or open the sportsbook.",
    home: "Home",
    casino: "Casino",
    sports: "Sports",
  },
} as const;

export default function NotFound() {
  const { lang } = useApp();
  const c = COPY[lang] ?? COPY.en;
  return (
    <div className="hero ctr" style={{ marginTop: 34 }}>
      <div className="bt" style={{ justifyContent: "center", gap: 10 }}>
        <div className="num" style={{ fontSize: 76, fontWeight: 900, color: "var(--gold)", letterSpacing: -4 }}>404</div>
        <span className="kb-demobadge">DEMO</span>
      </div>
      <h1 className="h1" style={{ fontSize: 30 }}>{c.title}</h1>
      <p className="lead" style={{ margin: "0 auto 22px" }}>{c.desc}</p>
      <div className="row wrap" style={{ justifyContent: "center" }}>
        <Link href="/" className="btn g">{c.home}</Link>
        <Link href="/casino" className="btn o">{c.casino}</Link>
        <Link href="/sports" className="btn o">{c.sports}</Link>
      </div>
    </div>
  );
}
