"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useApp } from "@/components/Shell";
import Icon from "@/components/Icon";
import { fmt } from "@/lib/catalog";

// هذه الصفحة مخصصة للإدارة فقط
export default function AdminTD() {
  const { me, lang, toast } = useApp();
  const isAr = lang === "ar";
  const [data, setData] = useState<any>(null);
  const [tab, setTab] = useState("funding");
  const [uid, setUid] = useState("");
  const [amt, setAmt] = useState("10");
  const [defCap, setDefCap] = useState("30");
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState("");

  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState<"user" | "secondary_admin">("user");
  const [creating, setCreating] = useState(false);
  const [formErr, setFormErr] = useState("");
  const [badField, setBadField] = useState<"name" | "email" | "password" | null>(null);
  const [createdInfo, setCreatedInfo] = useState<{ userId: string; tempPassword: string; role: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(() => {
    fetch("/api/admin/td", { cache: "no-store" }).then(r => r.json()).then(d => {
      if (d.ok) { setData(d); setDefCap(String(d.defaultCap)); }
    }).catch(() => {});
  }, []);
  useEffect(() => { if ((me?.role === "primary_admin" || me?.role === "secondary_admin" || me?.role === "admin")) load(); }, [me, load]);

  if (!me) return <div className="empty"><Icon name="lock" /><div style={{ marginBottom: 12 }}>Administrator sign-in required</div><Link href="/login" className="btn g">Sign in</Link></div>;
  if (!(me?.role === "primary_admin" || me?.role === "secondary_admin" || me?.role === "admin")) return <div className="empty"><Icon name="shield" /><div>403 - Administrator role required</div><Link href="/" className="btn o s" style={{ marginTop: 14 }}>Home</Link></div>;

  const act = async (action: string, userId?: string, amount?: number) => {
    setBusy(true);
    const r = await fetch("/api/admin/td", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, userId, amount }) });
    const d = await r.json(); setBusy(false);
    if (!d.ok) return toast(d.error ?? "Failed", "e");
    toast(d.message ?? "Saved", "j"); load();
  };

  const missingFields = !newName.trim() || !newEmail.trim() || newPassword.length < 6;

  const createAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErr("");
    setBadField(null);
    setCopied(false);

    if (!newName.trim()) {
      setBadField("name");
      setFormErr(isAr ? "يرجى إدخال الاسم الكامل." : "Please enter full name.");
      return;
    }
    if (!newEmail.trim() || !newEmail.includes("@")) {
      setBadField("email");
      setFormErr(isAr ? "يرجى إدخال بريد إلكتروني صحيح." : "Please enter a valid email address.");
      return;
    }
    if (newPassword.length < 6) {
      setBadField("password");
      setFormErr(isAr ? "كلمة السر المؤقتة يجب أن تكون 6 أحرف على الأقل." : "Temporary password must be at least 6 characters.");
      return;
    }

    setCreating(true);
    try {
      const res = await fetch("/api/admin/create-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName.trim(), email: newEmail.trim(), password: newPassword, role: newRole }),
      });
      const d = await res.json();
      setCreating(false);
      if (!res.ok || !d.ok) {
        setFormErr(d.error || (isAr ? "تعذر إنشاء الحساب." : "Could not create account."));
        return;
      }
      setCreatedInfo({ userId: String(d.userId || d.id || ""), tempPassword: newPassword, role: newRole });
      setNewName("");
      setNewEmail("");
      setNewPassword("");
      setNewRole("user");
      toast(isAr ? "تم إنشاء الحساب بنجاح" : "Account created", "j");
      load();
    } catch {
      setCreating(false);
      setFormErr(isAr ? "خطأ في الاتصال بالشبكة." : "Network error.");
    }
  };

  const copyTemp = async () => {
    if (!createdInfo) return;
    const text = `ID: ${createdInfo.userId}\nTemporary Password: ${createdInfo.tempPassword}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const users = (data?.users ?? []).filter((u: any) => (u.name + u.email + u.id).toLowerCase().includes(q.toLowerCase()));

  const fieldStyle = (key: "name" | "email" | "password") => ({
    padding: "10px 14px",
    minHeight: 44,
    fontSize: 13,
    background: "var(--k2-void, #07090F)",
    border: badField === key ? "1px solid var(--ember, #ef4444)" : "1px solid var(--k2-line2, rgba(255,255,255,0.14))",
    borderRadius: "var(--k2-r-m, 10px)",
    color: "var(--k2-txt, #f8fafc)",
    outline: "none",
  });

  return (
    <div className="col" dir={isAr ? "rtl" : "ltr"}>
      <div className="bt wrap">
        <h1 className="h2" style={{ margin: 0 }}><Icon name="shield" />TD Control Center</h1>
        <div className="row"><span className="kb-demobadge">Demo</span><Link href="/admin" className="btn o s">Main admin</Link></div>
      </div>

      <div className="note v">
        Simulation control surface. TD carries no monetary value and no payment integration exists.
        Every funding action and cap change is written to the audit trail below.
      </div>

      <div className="tabs">
        {[["funding","Funding by ID"],["caps","Weekly caps"],["rounds","Rounds"],["audit","Audit trail"]].map(([k,l]) => (
          <button key={k} className={"tab" + (tab === k ? " on" : "")} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>

      {tab === "funding" && (
        <>
          <div className="card pad">
            <h3 className="h3">Credit or debit an account by ID</h3>
            <div className="grid g2">
              <label className="f"><span>User ID</span><input className="in mono" value={uid} onChange={e => setUid(e.target.value)} placeholder="paste the account ID" /></label>
              <label className="f"><span>Amount (TD)</span><input className="in mono" type="number" min={0} step={1} value={amt} onChange={e => setAmt(e.target.value)} /></label>
            </div>
            <div className="chipline mb">{[10,20,50,100].map(v => <button key={v} className="btn o s" onClick={() => setAmt(String(v))}>{v} TD</button>)}</div>
            <div className="row wrap">
              <button className="btn j" disabled={busy || !uid} onClick={() => act("deposit", uid, Number(amt))}>Deposit TD</button>
              <button className="btn d" disabled={busy || !uid} onClick={() => act("withdraw", uid, Number(amt))}>Withdraw TD</button>
            </div>
          </div>
          <div className="card pad">
            <div className="bt wrap mb"><h3 className="h3" style={{ margin: 0 }}>Accounts</h3>
              <input className="in" style={{ maxWidth: 220 }} placeholder="Search..." value={q} onChange={e => setQ(e.target.value)} /></div>
            <div className="scroll"><table className="tbl">
              <thead><tr><th>Account</th><th>ID</th><th>Balance</th><th>Week net</th><th>Headroom</th><th></th></tr></thead>
              <tbody>{users.map((u: any) => (
                <tr key={u.id}>
                  <td><b className="xs">{u.name}</b><div className="xxs faint">{u.email}</div></td>
                  <td><button className="btn o x mono" onClick={() => { setUid(u.id); toast("ID copied to form", "j"); }}>{u.id.slice(0,10)}...</button></td>
                  <td className="mono xs">{fmt(u.balance)}</td>
                  <td className="mono xs" style={{ color: u.net >= 0 ? "var(--jade)" : "var(--ember)" }}>{u.net.toFixed(2)}</td>
                  <td className="mono xs">{u.headroom.toFixed(2)}</td>
                  <td><button className="btn o x" onClick={() => { setUid(u.id); setTab("funding"); }}>Select</button></td>
                </tr>
              ))}</tbody>
            </table></div>
          </div>
        </>
      )}

      {tab === "caps" && (
        <>
          <div className="card pad">
            <h3 className="h3">Default weekly ceiling for new accounts</h3>
            <div className="row wrap">
              <input className="in mono" style={{ maxWidth: 160 }} type="number" min={0} value={defCap} onChange={e => setDefCap(e.target.value)} />
              <button className="btn g" disabled={busy} onClick={() => act("defaultCap", undefined, Number(defCap))}>Save default</button>
            </div>
            <div className="xxs faint mt">Applied to any account without an individual ceiling.</div>
          </div>
          <div className="card pad">
            <h3 className="h3">Per-account ceilings</h3>
            <div className="scroll"><table className="tbl">
              <thead><tr><th>Account</th><th>Current cap</th><th>Week net</th><th>New cap</th><th></th></tr></thead>
              <tbody>{users.map((u: any) => <CapRow key={u.id} u={u} busy={busy} onSave={(v) => act("cap", u.id, v)} />)}</tbody>
            </table></div>
          </div>
        </>
      )}

      {tab === "rounds" && (
        <div className="card pad">
          <h3 className="h3">Recent casino rounds</h3>
          <div className="scroll"><table className="tbl">
            <thead><tr><th>Game</th><th>Engine</th><th>Stake</th><th>Payout</th><th>Mult</th><th>When</th></tr></thead>
            <tbody>{(data?.rounds ?? []).map((r: any) => (
              <tr key={r.id}>
                <td className="xs">{r.slug}</td><td className="xxs">{r.engine}</td>
                <td className="mono xs">{fmt(r.stake)}</td>
                <td className="mono xs" style={{ color: r.payout > 0 ? "var(--jade)" : "var(--faint)" }}>{fmt(r.payout)}</td>
                <td className="mono xs">{r.mult.toFixed(2)}x</td>
                <td className="xxs faint">{new Date(r.ts).toLocaleString()}</td>
              </tr>
            ))}</tbody>
          </table></div>
          {!(data?.rounds ?? []).length && <div className="empty">No rounds recorded yet.</div>}
        </div>
      )}

      {tab === "audit" && (
        <div className="card pad">
          <h3 className="h3">Administrator audit trail</h3>
          <div className="scroll"><table className="tbl">
            <thead><tr><th>Actor</th><th>Action</th><th>Target</th><th>Detail</th><th>When</th></tr></thead>
            <tbody>{(data?.audit ?? []).map((a: any) => (
              <tr key={a.id}>
                <td className="xs">{a.actor}</td>
                <td><span className="tag g">{a.action}</span></td>
                <td className="xs">{a.target}</td>
                <td className="xs dim">{a.detail}</td>
                <td className="xxs faint">{new Date(a.ts).toLocaleString()}</td>
              </tr>
            ))}</tbody>
          </table></div>
          {!(data?.audit ?? []).length && <div className="empty">No administrative actions yet.</div>}
        </div>
      )}

      <section className="k2-glass" style={{ marginTop: 24, padding: 20, border: "1px solid rgba(242,193,78,0.22)" }}>
        <div className="bt wrap" style={{ marginBottom: 12 }}>
          <div>
            <h3 style={{ margin: 0, fontFamily: "var(--k2-display)", color: "#F2C14E", fontSize: 17, fontWeight: 800 }}>
              {isAr ? "إنشاء حساب جديد" : "Create New Account"}
            </h3>
            <p style={{ fontSize: 12, color: "var(--k2-dim)", margin: "4px 0 0" }}>
              ((me?.role === "primary_admin" || me?.role === "admin") ? (isAr ? "إنشاء حساب مستخدم أو أدمن ثانوي بكلمة سر مؤقتة تظهر مرة واحدة." : "Create a user or secondary admin with a one-time temporary password.") : (isAr ? "إنشاء حساب مستخدم عادي بكلمة سر مؤقتة تظهر مرة واحدة." : "Create a regular user account with a one-time temporary password."))
            </p>
          </div>
          <span className="kb-demobadge">TD</span>
        </div>

        <form onSubmit={createAccount}>
          <div className="grid g2" style={{ gap: 14, marginBottom: 14 }}>
            <label className="f" style={{ margin: 0 }}>
              <span style={{ fontSize: 11, color: "#F2C14E", fontWeight: 800 }}>{isAr ? "الاسم الكامل" : "FULL NAME"}</span>
              <input
                type="text"
                value={newName}
                onChange={e => { setNewName(e.target.value); if (badField === "name") setBadField(null); }}
                placeholder={isAr ? "مثال: أحمد بن علي" : "e.g. Ahmed Ben Ali"}
                style={fieldStyle("name")}
              />
            </label>

            <label className="f" style={{ margin: 0 }}>
              <span style={{ fontSize: 11, color: "#F2C14E", fontWeight: 800 }}>{isAr ? "البريد الإلكتروني" : "EMAIL"}</span>
              <input
                type="email"
                value={newEmail}
                onChange={e => { setNewEmail(e.target.value); if (badField === "email") setBadField(null); }}
                placeholder="ahmed@example.com"
                style={fieldStyle("email")}
              />
            </label>

            <label className="f" style={{ margin: 0 }}>
              <span style={{ fontSize: 11, color: "#F2C14E", fontWeight: 800 }}>{isAr ? "كلمة السر المؤقتة" : "TEMPORARY PASSWORD"}</span>
              <input
                type="password"
                value={newPassword}
                onChange={e => { setNewPassword(e.target.value); if (badField === "password") setBadField(null); }}
                placeholder={isAr ? "6 أحرف على الأقل" : "At least 6 characters"}
                style={fieldStyle("password")}
              />
            </label>

            <label className="f" style={{ margin: 0 }}>
              <span style={{ fontSize: 11, color: "#F2C14E", fontWeight: 800 }}>{isAr ? "الدور" : "ROLE"}</span>
              <select
                value={newRole}
                onChange={e => setNewRole(e.target.value as "user" | "secondary_admin")}
                style={{
                  padding: "10px 14px",
                  minHeight: 44,
                  fontSize: 13,
                  background: "var(--k2-void, #07090F)",
                  border: "1px solid var(--k2-line2, rgba(255,255,255,0.14))",
                  borderRadius: "var(--k2-r-m, 10px)",
                  color: "var(--k2-txt, #f8fafc)",
                }}
              >
                <option value="user">{isAr ? "مستخدم عادي (User)" : "Regular User"}</option>
                {(me?.role === "primary_admin" || me?.role === "admin") && <option value="secondary_admin">{isAr ? "أدمن ثانوي (Secondary Admin)" : "Secondary Admin"}</option>}
              </select>
            </label>
          </div>

          {formErr && (
            <div className="note e mb" role="alert" style={{ borderColor: "var(--ember, #ef4444)" }}>
              {formErr}
            </div>
          )}

          <button
            type="submit"
            className="k2-btn k2-btn-gold"
            disabled={creating || missingFields}
            style={{
              width: "100%",
              minHeight: 44,
              padding: "12px 24px",
              fontWeight: 900,
              background: "#F2C14E",
              color: "#07090F",
              opacity: creating || missingFields ? 0.55 : 1,
            }}
          >
            {creating
              ? (isAr ? "جاري الإنشاء..." : "Creating...")
              : (isAr ? "إنشاء الحساب" : "Create Account")}
          </button>
        </form>

        {createdInfo && (
          <div
            className="note g mt"
            style={{
              border: "1px solid rgba(34,197,94,0.45)",
              background: "rgba(34,197,94,0.10)",
              padding: 14,
            }}
          >
            <div style={{ fontWeight: 800, marginBottom: 6 }}>
              {isAr ? "تم إنشاء الحساب — احفظ كلمة السر المؤقتة الآن (تظهر مرة واحدة):" : "Account created — copy temporary password now (shown once):"}
            </div>
            <div className="mono xs" style={{ display: "grid", gap: 4, marginBottom: 10 }}>
              <div>ID: {createdInfo.userId}</div>
              <div>Temporary Password: {createdInfo.tempPassword}</div>
              <div>Role: {createdInfo.role}</div>
            </div>
            <div className="row wrap" style={{ gap: 8 }}>
              <button
                type="button"
                className="btn g s"
                style={{ minHeight: 44 }}
                onClick={copyTemp}
              >
                {copied ? (isAr ? "تم النسخ" : "Copied") : (isAr ? "نسخ البيانات" : "Copy credentials")}
              </button>
              <button
                type="button"
                className="btn o s"
                style={{ minHeight: 44 }}
                onClick={() => { setCreatedInfo(null); setCopied(false); }}
              >
                {isAr ? "إخفاء" : "Dismiss"}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function CapRow({ u, busy, onSave }: { u: any; busy: boolean; onSave: (v: number) => void }) {
  const [v, setV] = useState(String(u.cap));
  return (
    <tr>
      <td><b className="xs">{u.name}</b><div className="xxs faint">{u.email}</div></td>
      <td className="mono xs">{u.cap} TD</td>
      <td className="mono xs" style={{ color: u.net >= 0 ? "var(--jade)" : "var(--ember)" }}>{u.net.toFixed(2)}</td>
      <td><input className="in mono" style={{ maxWidth: 110, padding: "6px 10px" }} type="number" min={0} value={v} onChange={e => setV(e.target.value)} /></td>
      <td><button className="btn g x" disabled={busy} onClick={() => onSave(Number(v))}>Save</button></td>
    </tr>
  );
}
