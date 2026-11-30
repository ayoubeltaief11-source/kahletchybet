"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";

const CP_STYLE = `
.cp-shell {
  min-height: 75vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
}
.cp-card {
  width: 100%;
  max-width: 440px;
  padding: 24px;
  border-radius: var(--k2-r-l, 14px);
  background: linear-gradient(160deg, rgba(20, 26, 40, 0.94), rgba(7, 9, 15, 0.98));
  border: 1px solid rgba(242, 193, 78, 0.28);
  box-shadow: 0 18px 42px rgba(0, 0, 0, 0.55);
}
.cp-field {
  width: 100%;
  min-height: 44px;
  padding: 10px 14px;
  font-size: 14px;
  background: #07090F;
  color: #F8FAFC;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: var(--k2-r-m, 10px);
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}
.cp-field:hover {
  border-color: rgba(242, 193, 78, 0.55);
}
.cp-field:focus,
.cp-field:focus-visible,
.cp-submit:focus-visible {
  outline: 2px solid #F2C14E;
  outline-offset: 2px;
  border-color: #F2C14E;
}
.cp-field.is-err {
  border-color: #EF4444;
  box-shadow: 0 0 0 1px rgba(239, 68, 68, 0.35);
}
.cp-submit {
  width: 100%;
  min-height: 44px;
  padding: 12px 24px;
  font-weight: 900;
  font-size: 14px;
  border-radius: var(--k2-r-m, 10px);
  background: #F2C14E;
  color: #07090F;
  border: none;
  cursor: pointer;
}
.cp-submit:hover:not(:disabled) {
  filter: brightness(1.06);
}
.cp-submit:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
`;

export default function ChangePasswordPage() {
  const router = useRouter();
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [badField, setBadField] = useState<"old" | "new" | "confirm" | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const missing = !oldPassword || newPassword.length < 6 || confirmPassword.length < 6;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBadField(null);

    if (!oldPassword) {
      setBadField("old");
      setError("يرجى إدخال كلمة المرور القديمة.");
      return;
    }
    if (newPassword.length < 6) {
      setBadField("new");
      setError("كلمة المرور الجديدة يجب أن تتكون من 6 أحرف على الأقل.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setBadField("confirm");
      setError("كلمتا المرور الجديدة غير متطابقتين.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ oldPassword, newPassword }),
      });
      const data = await res.json().catch(() => ({}));
      setSubmitting(false);
      if (!res.ok || data.ok === false) {
        setBadField("old");
        setError(data.error || "تعذر تغيير كلمة المرور. تحقق من كلمة المرور القديمة.");
        return;
      }
      setSuccess(true);
      setTimeout(() => router.push("/dashboard"), 1800);
    } catch {
      setSubmitting(false);
      setError("تعذر الاتصال بالخادم. حاول مرة أخرى.");
    }
  };

  return (
    <div className="cp-shell" dir="rtl">
      <style>{CP_STYLE}</style>
      <div className="cp-card">
        <div className="bt wrap" style={{ marginBottom: 16 }}>
          <div>
            <h1 className="h2" style={{ margin: 0, color: "#F2C14E", fontFamily: "var(--k2-display)" }}>
              <Icon name="lock" /> تغيير كلمة المرور
            </h1>
            <p style={{ margin: "6px 0 0", fontSize: 12, color: "var(--k2-dim)" }}>
              أدخل كلمة المرور القديمة ثم أنشئ كلمة مرور جديدة لحماية حسابك.
            </p>
          </div>
          <span className="kb-demobadge">DEMO</span>
        </div>

        {success ? (
          <div
            role="status"
            style={{
              padding: 16,
              borderRadius: "var(--k2-r-m, 10px)",
              background: "rgba(34, 197, 94, 0.14)",
              border: "1px solid rgba(34, 197, 94, 0.5)",
              color: "#4ADE80",
              fontWeight: 700,
              fontSize: 14,
            }}
          >
            تم تحديث كلمة المرور بنجاح. جارٍ تحويلك إلى لوحة الحساب...
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <label className="f" style={{ margin: 0 }}>
              <span style={{ fontSize: 12, color: "#F2C14E", fontWeight: 800, marginBottom: 6, display: "block" }}>
                كلمة المرور القديمة
              </span>
              <input
                type="password"
                value={oldPassword}
                onChange={(e) => { setOldPassword(e.target.value); if (badField === "old") setBadField(null); }}
                placeholder="أدخل كلمة المرور الحالية"
                className={"cp-field" + (badField === "old" ? " is-err" : "")}
                autoComplete="current-password"
              />
            </label>

            <label className="f" style={{ margin: 0 }}>
              <span style={{ fontSize: 12, color: "#F2C14E", fontWeight: 800, marginBottom: 6, display: "block" }}>
                كلمة المرور الجديدة
              </span>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => { setNewPassword(e.target.value); if (badField === "new") setBadField(null); }}
                placeholder="6 أحرف على الأقل"
                className={"cp-field" + (badField === "new" ? " is-err" : "")}
                autoComplete="new-password"
              />
            </label>

            <label className="f" style={{ margin: 0 }}>
              <span style={{ fontSize: 12, color: "#F2C14E", fontWeight: 800, marginBottom: 6, display: "block" }}>
                تأكيد كلمة المرور الجديدة
              </span>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => { setConfirmPassword(e.target.value); if (badField === "confirm") setBadField(null); }}
                placeholder="أعد كتابة كلمة المرور الجديدة"
                className={"cp-field" + (badField === "confirm" ? " is-err" : "")}
                autoComplete="new-password"
              />
            </label>

            {error && (
              <div
                role="alert"
                style={{
                  padding: "10px 12px",
                  borderRadius: "var(--k2-r-m, 10px)",
                  background: "rgba(239, 68, 68, 0.14)",
                  border: "1px solid #EF4444",
                  color: "#FCA5A5",
                  fontSize: 13,
                  fontWeight: 700,
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              className="cp-submit"
              disabled={submitting || missing}
            >
              {submitting ? "جارٍ حفظ كلمة المرور..." : "حفظ كلمة المرور الجديدة"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
