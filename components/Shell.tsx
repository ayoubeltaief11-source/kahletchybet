"use client";
import Link from "next/link";
import { BalanceProvider } from "@/lib/balance-context";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, createContext, useContext, useCallback } from "react";
import Icon from "./Icon";
import { SPORTS, tr, fmt, type Lang } from "@/lib/catalog";

type Me = { id: string; email: string; name: string; role: string; avatar: string; balance: number } | null;
const Ctx = createContext<{ me: Me; lang: Lang; setLang: (l: Lang) => void; refresh: () => void; toast: (m: string, k?: string) => void }>({ me: null, lang: "en", setLang: () => {}, refresh: () => {}, toast: () => {} });
export const useApp = () => useContext(Ctx);

const NAV = [
  { href: "/", key: "home", icon: "home" },
  { href: "/sports", key: "sports", icon: "football" },
  { href: "/casino", key: "casino", icon: "casino" },
  { href: "/wallet", key: "wallet", icon: "wallet" },
  { href: "/dashboard", key: "dashboard", icon: "user" },
] as const;

export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname(); const router = useRouter();
  const [me, setMe] = useState<Me>(null);
  const [lang, setLangState] = useState<Lang>("en");
  const [msg, setMsg] = useState<{ m: string; k: string } | null>(null);
  const [busy, setBusy] = useState(true);

  const refresh = useCallback(() => {
    fetch("/api/auth/me", { cache: "no-store" }).then(r => r.json()).then(d => { setMe(d.user ?? null); setBusy(false); }).catch(() => setBusy(false));
  }, []);

  useEffect(() => {
    const saved = (typeof localStorage !== "undefined" && localStorage.getItem("kb_lang")) as Lang | null;
    const l: Lang = saved === "ar" || saved === "fr" ? saved : "en";
    setLangState(l); document.documentElement.lang = l; document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
    refresh();
    const iv = setInterval(refresh, 25000);
    return () => clearInterval(iv);
  }, [refresh]);

  const setLang = (l: Lang) => {
    setLangState(l); localStorage.setItem("kb_lang", l);
    document.documentElement.lang = l; document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
  };
  const toast = (m: string, k = "g") => { setMsg({ m, k }); setTimeout(() => setMsg(null), 3400); };
  const on = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));

  const signOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setMe(null); toast("Signed out", "j"); router.push("/"); router.refresh();
  };

  return (
    <Ctx.Provider value={{ me, lang, setLang, refresh, toast }}>
      <div className="app">
        <aside className="side">
          <Link href="/" className="brand">
            <div className="crest" />
            <div className="wordmark">kahlatchy<i>bet</i><small>DEMO PLATFORM</small></div><span className="kb-demobadge">Demo</span>
          </Link>
          {NAV.map(n => (
            <Link key={n.href} href={n.href} className={"nav" + (on(n.href) ? " on" : "")}>
              <Icon name={n.icon} /><span>{tr(lang, n.key as any)}</span>
            </Link>
          ))}
          {(me?.role === "primary_admin" || me?.role === "secondary_admin" || me?.role === "admin") && (
            <Link href="/admin" className={"nav" + (on("/admin") ? " on" : "")}><Icon name="shield" /><span>{tr(lang, "admin")}</span></Link>
          )}
          <div style={{ height: 14 }} />
          <div className="xxs faint" style={{ paddingInlineStart: 13, letterSpacing: 1.4, fontWeight: 900 }}>SPORTS</div>
          <div style={{ overflowY: "auto", flex: 1, marginTop: 6 }}>
            {SPORTS.map(s => (
              <Link key={s.key} href={"/sports/" + s.key} className={"nav" + (path === "/sports/" + s.key ? " on" : "")} style={{ padding: "8px 13px", fontSize: 13 }}>
                <Icon name={s.icon} /><span>{lang === "ar" ? s.ar : lang === "fr" ? s.fr : s.en}</span>
              </Link>
            ))}
          </div>
          <div className="sidefoot"><b>DEMO / EDUCATIONAL</b>{tr(lang, "demo")}</div>
        </aside>

        <div className="main">
          <header className="top">
            <Link href="/" className="wordmark" style={{ fontSize: 16 }}>kahlatchy<i>bet</i></Link><span className="kb-demobadge">Demo</span>
            <nav className="toplinks">
              {NAV.map(n => <Link key={n.href} href={n.href} className={on(n.href) ? "on" : ""}>{tr(lang, n.key as any)}</Link>)}
              {(me?.role === "primary_admin" || me?.role === "secondary_admin" || me?.role === "admin") && <Link href="/admin" className={on("/admin") ? "on" : ""}>{tr(lang, "admin")}</Link>}{(me?.role === "primary_admin" || me?.role === "secondary_admin" || me?.role === "admin") && <Link href="/admin/td" className={on("/admin/td") ? "on" : ""}>TD Control</Link>}
            </nav>
            <div className="langs">
              {(["en", "ar", "fr"] as Lang[]).map(l => (
                <button key={l} className={lang === l ? "on" : ""} onClick={() => setLang(l)}>{l.toUpperCase()}</button>
              ))}
            </div>
            {!busy && (me ? (
              <>
                <Link href="/wallet" className="purse"><Icon name="wallet" />{(me.role === "primary_admin" || me.role === "admin") ? "Unlimited" : fmt(me.balance)}</Link>
                <Link href="/dashboard" className="ava" title={me.name}>{me.name.slice(0, 1).toUpperCase()}</Link>
                <button className="btn o s" onClick={signOut}><Icon name="logout" /></button>
              </>
            ) : (
              <>
                <Link href="/login" className="btn o s">{tr(lang, "signin")}</Link>
                <Link href="/register" className="btn g s">{tr(lang, "register")}</Link>
              </>
            ))}
          </header>

          <main className="main"><BalanceProvider>{children}</BalanceProvider></main>

          <footer className="foot">
            <div>{tr(lang, "demo")}</div>
            <div style={{ marginTop: 6 }}>
              <Link href="/legal/terms">{lang === "ar" ? "الشروط" : lang === "fr" ? "Conditions" : "Terms"}</Link> · <Link href="/legal/privacy">{lang === "ar" ? "الخصوصية" : lang === "fr" ? "Confidentialité" : "Privacy"}</Link> · <Link href="/legal/responsible">{lang === "ar" ? "اللعب المسؤول" : lang === "fr" ? "Jeu responsable" : "Responsible Play"}</Link> · <Link href="/legal/integrations">{lang === "ar" ? "التكاملات" : lang === "fr" ? "Intégrations" : "Integrations"}</Link> · <Link href="/legal/simulation">{lang === "ar" ? "المحاكاة" : lang === "fr" ? "Simulation" : "Simulation"}</Link>
            </div>
            <div style={{ marginTop: 6 }}>(c) {new Date().getFullYear()} kahlatchybet - 18+ educational demonstration.</div>
          </footer>
        </div>

        <nav className="dock">
          {NAV.map(n => (
            <Link key={n.href} href={n.href} className={on(n.href) ? "on" : ""}><Icon name={n.icon} /><span>{tr(lang, n.key as any)}</span></Link>
          ))}
        </nav>
      </div>
      {msg && <div className={"toast " + msg.k}>{msg.m}</div>}
    </Ctx.Provider>
  );
}
