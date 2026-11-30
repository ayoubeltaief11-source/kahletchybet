"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useApp } from "@/components/Shell";
import Icon from "@/components/Icon";
import { fmt } from "@/lib/catalog";

// هذه الصفحة مخصصة للإدارة فقط
const TD_CREATE_STYLE = `
.td-create-card {
  margin-top: 24px;
  padding: 22px;
  border-radius: var(--k2-r-l, 14px);
  background: linear-gradient(160deg, rgba(20, 26, 40, 0.92), rgba(7, 9, 15, 0.96));
  border: 1px solid rgba(242, 193, 78, 0.28);
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.45);
}
.td-create-field {
  width: 100%;
  min-height: 44px;
  padding: 10px 14px;
  font-size: 13px;
  background: #07090F;
  color: #F8FAFC;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: var(--k2-r-m, 10px);
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}
.td-create-field:hover {
  border-color: rgba(242, 193, 78, 0.55);
}
.td-create-field:focus,
.td-create-field:focus-visible,
.td-create-btn:focus-visible,
.td-copy-btn:focus-visible {
  outline: 2px solid #F2C14E;
  outline-offset: 2px;
  border-color: #F2C14E;
}
.td-create-field.is-err {
  border-color: #EF4444;
  box-shadow: 0 0 0 1px rgba(239, 68, 68, 0.35);
}
.td-create-btn {
  width: 100%;
  min-height: 44px;
  padding: 12px 24px;
  font-weight: 900;
  border-radius: var(--k2-r-m, 10px);
  background: #F2C14E;
  color: #07090F;
  border: none;
  cursor: pointer;
}
.td-create-btn:hover:not(:disabled) {
  filter: brightness(1.06);
}
.td-create-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.td-copy-btn {
  min-height: 44px;
  padding: 10px 16px;
}
`;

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
                  <td><div className="row" style={{ gap: 6, flexWrap: "nowrap" }}>
                    <button className="btn o x" onClick={() => { setUid(u.id); setTab("funding"); }}>Select</button>
                    {(u.id !== me?.id && ((me?.role === "primary_admin" || me?.role === "admin") || u.role === "user")) && (
                      <button
                        type="button"
                        className="btn d x td-copy-btn"
                        disabled={busy}
                        onClick={() => {
                          const msg = isAr
                            ? "هل أنت متأكد من حذف الحساب نهائياً: " + u.email + "؟"
                            : "Permanently delete account " + u.email + "?";
                          if (window.confirm(msg)) act("delete", u.id);
                        }}
                      >
                        {isAr ? "حذف" : "Delete"}
                      </button>
                    )}
                  </div></td>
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

      <style>{TD_CREATE_STYLE}</style>
      <section className="td-create-card" dir={isAr ? "rtl" : "ltr"}>
        <div className="bt wrap" style={{ marginBottom: 14 }}>
          <div>
            <h3 style={{ margin: 0, fontFamily: "var(--k2-display)", color: "#F2C14E", fontSize: 18, fontWeight: 800 }}>
              {isAr ? "إنشاء حساب جديد" : "Create New Account"}
            </h3>
            <p style={{ fontSize: 12, color: "var(--k2-dim)", margin: "4px 0 0" }}>
              {((me?.role === "primary_admin" || me?.role === "admin")
                ? (isAr ? "إنشاء حساب مستخدم أو أدمن ثانوي بكلمة سر مؤقتة تظهر مرة واحدة." : "Create a user or secondary admin with a one-time temporary password.")
                : (isAr ? "إنشاء حساب مستخدم عادي بكلمة سر مؤقتة تظهر مرة واحدة." : "Create a regular user account with a one-time temporary password."))}
            </p>
          </div>
          <span className="kb-demobadge">DEMO</span>
        </div>

        <form onSubmit={createAccount} noValidate>
          <div className="grid g2" style={{ gap: 14, marginBottom: 14 }}>
            <label className="f" style={{ margin: 0 }}>
              <span style={{ fontSize: 12, color: "#F2C14E", fontWeight: 800, marginBottom: 6, display: "block" }}>
                {isAr ? "الاسم الكامل" : "Full Name"}
              </span>
              <input
                type="text"
                value={newName}
                onChange={e => { setNewName(e.target.value); if (badField === "name") setBadField(null); }}
                placeholder={isAr ? "مثال: أحمد بن علي" : "e.g. Ahmed Ben Ali"}
                className={"td-create-field" + (badField === "name" ? " is-err" : "")}
              />
            </label>

            <label className="f" style={{ margin: 0 }}>
              <span style={{ fontSize: 12, color: "#F2C14E", fontWeight: 800, marginBottom: 6, display: "block" }}>
                {isAr ? "البريد الإلكتروني" : "Email"}
              </span>
              <input
                type="email"
                value={newEmail}
                onChange={e => { setNewEmail(e.target.value); if (badField === "email") setBadField(null); }}
                placeholder="ahmed@example.com"
                className={"td-create-field" + (badField === "email" ? " is-err" : "")}
              />
            </label>

            <label className="f" style={{ margin: 0 }}>
              <span style={{ fontSize: 12, color: "#F2C14E", fontWeight: 800, marginBottom: 6, display: "block" }}>
                {isAr ? "كلمة السر المؤقتة" : "Temporary Password"}
              </span>
              <input
                type="password"
                value={newPassword}
                onChange={e => { setNewPassword(e.target.value); if (badField === "password") setBadField(null); }}
                placeholder={isAr ? "6 أحرف على الأقل" : "At least 6 characters"}
                className={"td-create-field" + (badField === "password" ? " is-err" : "")}
              />
            </label>

            <label className="f" style={{ margin: 0 }}>
              <span style={{ fontSize: 12, color: "#F2C14E", fontWeight: 800, marginBottom: 6, display: "block" }}>
                {isAr ? "الدور" : "Role"}
              </span>
              <select
                value={newRole}
                onChange={e => setNewRole(e.target.value as "user" | "secondary_admin")}
                className="td-create-field"
              >
                <option value="user">{isAr ? "مستخدم عادي (User)" : "Regular User"}</option>
                {(me?.role === "primary_admin" || me?.role === "admin") && (
                  <option value="secondary_admin">{isAr ? "أدمن ثانوي (Secondary Admin)" : "Secondary Admin"}</option>
                )}
              </select>
            </label>
          </div>

          {formErr && (
            <div
              className="note e mb"
              role="alert"
              style={{ borderColor: "#EF4444", background: "rgba(239, 68, 68, 0.12)", color: "#FCA5A5" }}
            >
              {formErr}
            </div>
          )}

          <button
            type="submit"
            className="td-create-btn"
            disabled={creating || missingFields}
          >
            {creating
              ? (isAr ? "جاري إنشاء الحساب..." : "Creating account...")
              : (isAr ? "إنشاء الحساب" : "Create Account")}
          </button>
        </form>

        {createdInfo && (
          <div
            className="note g mt"
            style={{
              border: "1px solid rgba(34, 197, 94, 0.5)",
              background: "rgba(34, 197, 94, 0.12)",
              padding: 16,
              borderRadius: "var(--k2-r-m, 10px)",
            }}
          >
            <div style={{ fontWeight: 800, marginBottom: 8 }}>
              {isAr ? "تم إنشاء الحساب — احفظ كلمة السر المؤقتة الآن (تظهر مرة واحدة):" : "Account created — copy temporary password now (shown once):"}
            </div>
            <div className="mono xs" style={{ fontVariantNumeric: "tabular-nums", display: "grid", gap: 4, marginBottom: 12 }}>
              <div>ID: {createdInfo.userId}</div>
              <div>{isAr ? "كلمة السر المؤقتة" : "Temporary Password"}: {createdInfo.tempPassword}</div>
              <div>{isAr ? "الدور" : "Role"}: {createdInfo.role}</div>
            </div>
            <div className="row wrap" style={{ gap: 10 }}>
              <button
                type="button"
                className="btn g s td-copy-btn"
                onClick={copyTemp}
              >
                {copied ? (isAr ? "تم النسخ" : "Copied") : (isAr ? "نسخ البيانات" : "Copy credentials")}
              </button>
              <button
                type="button"
                className="btn o s td-copy-btn"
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
