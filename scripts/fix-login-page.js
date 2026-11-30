const fs = require("fs");
const p = "app/login/page.tsx";
const t = `"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/Shell";
import Icon from "@/components/Icon";
import { tr } from "@/lib/catalog";

export default function Login() {
  const { lang, refresh, toast } = useApp();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [prompt, setPrompt] = useState<{ user: string; mustChange: boolean; promptShown: boolean } | null>(null);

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
      refresh();
      toast("Welcome back, " + d.user.name, "j");
      if (d.mustChangePassword === true && d.promptShown !== true) {
        setPrompt({ user: d.user.name, mustChange: true, promptShown: false });
        return;
      }
      window.location.assign("/dashboard");
    } catch {
      setBusy(false);
      setErr("Network error");
    }
  };

  const onLater = async () => {
    try {
      await fetch("/api/auth/skip-password-prompt", { method: "POST" });
    } catch {}
    window.location.assign("/dashboard");
  };

  if (prompt) {
    return (
      <div style={{ maxWidth: 470, margin: "26px auto" }}>
        <div className="card pad fade">
          <div className="ctr mb">
            <div className="crest" style={{ width: 58, height: 58, margin: "0 auto 14px" }} />
            <h1 className="h2" style={{ justifyContent: "center" }}>{tr(lang, "welcome") || "Welcome"}, {prompt.user}</h1>
          </div>
          <div className="note g mb" style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
            <Icon name="shield" />
            <div>
              <div style={{ fontWeight: 900, marginBottom: 4 }}>Temporary password</div>
              <div className="xs" style={{ opacity: .85 }}>
                Your account was created by an administrator with a temporary password. For your security, change it now. You can skip this step once.
              </div>
            </div>
          </div>
          <div className="row" style={{ gap: 10 }}>
            <Link href="/change-password" className="btn g" style={{ flex: 1, padding: "14px 16px" }}>
              <Icon name="lock" />Change password
            </Link>
            <button className="btn o" onClick={onLater} style={{ flex: 1, padding: "14px 16px" }}>
              Later
            </button>
          </div>
          <div className="xxs dim ctr mt">This message is shown only once.</div>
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
          <p className="xs dim" style={{ margin: 0 }}>Access your kahlatchybet demo account</p>
        </div>
        <form onSubmit={submit}>
          <label className="f">
            <span>Email</span>
            <input className="in" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
          </label>
          <label className="f">
            <span>Password</span>
            <input className="in" type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="" />
          </label>
          {err && <div className="note e mb">{err}</div>}
          <button className="btn j w" disabled={busy}>{busy ? "Signing in" : tr(lang, "signin")}</button>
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
`;
fs.writeFileSync(p, t, "utf8");
console.log("REPLACED " + p + " (" + t.length + " bytes)");
