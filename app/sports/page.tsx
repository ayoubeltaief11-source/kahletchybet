"use client";
import Link from "next/link";
import { useApp } from "@/components/Shell";
import Icon from "@/components/Icon";
import { SPORTS, tr } from "@/lib/catalog";

export default function SportsIndex() {
  const { lang } = useApp();
  return (
    <div className="col">
      <h1 className="h2"><Icon name="globe" />{tr(lang, "sports")}</h1>
      <div className="note g">{tr(lang, "demo")}</div>
      <div className="grid g3">
        {SPORTS.map(s => (
          <Link key={s.key} href={"/sports/" + s.key} className="card hov pad">
            <div className="row mb">
              <div style={{ width: 52, height: 52, borderRadius: 15, display: "grid", placeItems: "center", background: `linear-gradient(140deg,${s.hue}33,transparent)`, border: `1px solid ${s.hue}44`, color: s.hue }}><Icon name={s.icon} /></div>
              <div><b style={{ fontSize: 17 }}>{lang === "ar" ? s.ar : lang === "fr" ? s.fr : s.en}</b>
                <div className="xxs faint">{lang === "ar" ? "مباريات ونتائج مباشرة وأسواق" : lang === "fr" ? "Matchs, scores en direct et marchés" : "Fixtures, live scores and markets"}</div></div>
            </div>
            <div className="bt"><span className="tag n">{lang === "ar" ? "الأسواق" : lang === "fr" ? "MARCHÉS" : "MARKETS"}</span><span className="btn o s">{lang === "ar" ? "استعراض ←" : lang === "fr" ? "Ouvrir →" : "Open →"}</span></div>
          </Link>
        ))}
      </div>
    </div>
  );
}