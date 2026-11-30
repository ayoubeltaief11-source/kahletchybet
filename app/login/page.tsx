"use client";
import { useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/Shell";
import Icon from "@/components/Icon";
import { tr } from "@/lib/catalog";
import { t as ti18n, getDir } from "@/lib/i18n";

export default function Login() {
  const { lang, refresh, toast } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [prompt, setPrompt] = useState<{ user: string } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      const r = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const d = await r.json();
      setBusy(false);
      if (!d.ok) {
        setErr(d.error ?? "Sign-in failed");
        return;
      }
      await refresh();
      toast((lang === "ar" ? "أهلاً بعودتك، " : lang === "fr" ? "Bon retour, " : "Welcome back, ") + d.user.name, "j");
      if (d.mustChangePassword === true && d.promptShown !== true) {
        setPrompt({ user: d.user.name });
        return;
      }
      window.location.assign("/dashboard");
    } catch {
      setBusy(false);
      setErr(lang === "ar" ? "خطأ في الاتصال بالشبكة" : lang === "fr" ? "Erreur réseau" : "Network error");
    }
  };

  const onLater = async () => {
    try {
      await fetch("/api/auth/skip-password-prompt", { method: "POST" });
    } catch {}
    await refresh();
    window.location.assign("/dashboard");
  };

  if (prompt) {
    const dir = getDir(lang as any);
    return (
      <div dir={dir} style={{ maxWidth: 470, margin: "26px auto" }}>
        <div className="card pad fade">
          <div className="ctr mb">
            <div className="crest" style={{ width: 58, height: 58, margin: "0 auto 14px" }} />
            <h1 className="h2" style={{ justifyContent: "center" }}>{tr(lang, "welcome") || "Welcome"}, {prompt.user}</h1>
          </div>
          <div className="note g mb" style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
            <Icon name="shield" />
            <div>
              <div style={{ fontWeight: 900, marginBottom: 4 }}>{ti18n(lang as any, "auth.tempPwTitle")}</div>
              <div className="xs" style={{ opacity: .88, lineHeight: 1.55 }}>
                {ti18n(lang as any, "auth.tempPwDesc")}
              </div>
            </div>
          </div>
          <div className="row" style={{ gap: 10 }}>
            <Link href="/change-password" className="btn g" style={{ flex: 1, padding: "14px 16px", minHeight: 44 }}>
              <Icon name="lock" />{ti18n(lang as any, "auth.changePwNow")}
            </Link>
            <button type="button" className="btn o" onClick={onLater} style={{ flex: 1, padding: "14px 16px", minHeight: 44 }}>
              {ti18n(lang as any, "auth.later")}
            </button>
          </div>
          <div className="xxs dim ctr mt">{ti18n(lang as any, "auth.shownOnce")}</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 470, margin: "26px auto" }}>
      <div className="card pad fade">
        <div className="ctr mb">
          <div className="crest" style={{ width: 58, height: 58, margin: "0 auto 14px" }} />
          <h1 className="h2" style={{ justifyContent: "center" }}>{tr(lang, "signin")}</h1>
        </div>
        <form onSubmit={submit}>
          <label className="f">
            <span>{lang === "ar" ? "البريد الإلكتروني" : lang === "fr" ? "E-mail" : "Email"}</span>
            <input className="in" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
          </label>
          <label className="f">
            <span>{lang === "ar" ? "كلمة المرور" : lang === "fr" ? "Mot de passe" : "Password"}</span>
            <input className="in" type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="" />
          </label>
          {err && <div className="note e mb">{err}</div>}
          <button type="submit" className="btn j w" disabled={busy} style={{ minHeight: 44 }}>{busy ? "Signing in..." : tr(lang, "signin")}</button>
        </form>
        <div className="ctr mt xs">
          <span className="dim">No account? </span>
          <Link href="/register" style={{ color: "var(--gold-hi)", fontWeight: 800 }}>{tr(lang, "register")}</Link>
        </div>
        <div className="card pad mt" style={{ background: "var(--void)" }}>
          <div className="xxs dim mb" style={{ fontWeight: 800, letterSpacing: 1 }}>SEEDED DEMO ACCOUNTS</div>
          <div className="xxs mono">player@kahlatchybet.demo  Player123!</div>
          <div className="xxs mono">admin@kahlatchybet.demo  ChangeMe123!</div>
        </div>
        <div className="note g mt">{tr(lang, "demo")}</div>
      </div>
    </div>
  );
}
