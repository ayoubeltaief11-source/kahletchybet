"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/Shell";
import Icon from "@/components/Icon";
import { tr, fmt } from "@/lib/catalog";

export default function Wallet() {
  const { me, lang, refresh, toast } = useApp();
  const [rows, setRows] = useState<any[]>([]);
  const [filter, setFilter] = useState("ALL");
  const [dailyClaimed, setDailyClaimed] = useState(false);

  const load = useCallback(() => {
    fetch("/api/wallet", { cache: "no-store" })
      .then(r => r.json())
      .then(d => { if (d.ok) setRows(d.ledger ?? []); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (me) load();
    try {
      const last = localStorage.getItem("pp_daily_claim");
      if (last && Date.now() - Number(last) < 86400000) setDailyClaimed(true);
    } catch (e) {}
  }, [me, load]);

  const claimDaily = () => {
    if (dailyClaimed) return;
    try { localStorage.setItem("pp_daily_claim", String(Date.now())); } catch (e) {}
    setDailyClaimed(true);
    toast(lang === "ar" ? "تمت إضافة رصيد TD المجاني اليومي" : lang === "fr" ? "Crédits TD quotidiens ajoutés" : "Daily free credits added", "j");
    refresh();
  };

  if (!me) {
    return (
      <div className="empty">
        <Icon name="lock" />
        <div style={{ fontWeight: 750, marginBottom: 12 }}>{lang === "ar" ? "سجّل الدخول لفتح محفظتك التجريبية" : lang === "fr" ? "Connectez-vous pour ouvrir votre portefeuille démo" : "Sign in to open your demo wallet"}</div>
        <Link href="/login" className="btn g">{tr(lang, "signin")}</Link>
      </div>
    );
  }

  const sum = (k: string[]) => rows.filter(r => k.includes(r.kind)).reduce((a, r) => a + r.amount, 0);
  const shown = rows.filter(r => filter === "ALL" || r.kind === filter);

  return (
    <div className="col">
      <h1 className="h2"><Icon name="wallet" />{tr(lang, "wallet")}</h1>
      <div className="hero ctr" style={{ padding: "40px 26px" }}>
        <div className="xs dim">{tr(lang, "balance")}</div>
        <div className="h1 num" style={{ marginTop: 6 }}>{fmt(me.balance)} TD</div>
        <div className="note g mt" style={{ fontSize: 12 }}>
          <Icon name="info" /> {lang === "ar" ? "عرض تعليمي فقط. أرصدة افتراضية بدون أموال حقيقية." : lang === "fr" ? "Démo éducative uniquement. Crédits virtuels sans argent réel." : "Educational demo only. Virtual credits. No real money."}
        </div>
      </div>

      <div className="grid g4">
        <div className="stat j"><span>{lang === "ar" ? "رصيد مجاني" : lang === "fr" ? "Crédits gratuits" : "Free Credits"}</span><b className="num" style={{ color: "var(--jade)" }}>{fmt(sum(["DAILY", "BONUS"]))}</b></div>
        <div className="stat e"><span>{lang === "ar" ? "رصيد مستخدم" : lang === "fr" ? "Crédits utilisés" : "Spent Credits"}</span><b className="num" style={{ color: "var(--ember)" }}>{fmt(sum(["BET"]))}</b></div>
        <div className="stat"><span>{lang === "ar" ? "إجمالي المراهنة" : lang === "fr" ? "Misé" : "Staked"}</span><b className="num">{fmt(sum(["BET"]) + sum(["WAGER"]))}</b></div>
        <div className="stat"><span>{lang === "ar" ? "عدد القيود" : lang === "fr" ? "Écritures" : "Entries"}</span><b className="num">{rows.length}</b></div>
      </div>

      <div className="card pad">
        <button className="btn g" onClick={claimDaily} disabled={dailyClaimed}>
          <Icon name="gift" /> {dailyClaimed ? (lang === "ar" ? "تم الاستلام (التالي خلال 24 ساعة)" : lang === "fr" ? "Réclamé (prochain dans 24h)" : "Claimed (next in 24h)") : (lang === "ar" ? "مكافأة TD مجانية يومية" : lang === "fr" ? "TD gratuits quotidiens" : "Daily Free TD")}
        </button>
      </div>

      <div className="tabs" style={{ margin: 0 }}>{["ALL", "BET", "WIN", "DAILY", "BONUS"].map(k => (
        <button key={k} className={filter === k ? "on" : ""} onClick={() => setFilter(k)}>{k}</button>
      ))}</div>

      <div className="card pad">
        <div className="h3 mb">{lang === "ar" ? "سجل المعاملات" : lang === "fr" ? "Historique des transactions" : "Transaction history"}</div>
        {shown.length === 0 ? <div className="dim">{lang === "ar" ? "لا توجد معاملات بعد" : lang === "fr" ? "Aucune transaction pour le moment" : "No transactions yet"}</div> : (
          <div className="col" style={{ gap: 8 }}>
            {shown.slice(0, 50).map((r, i) => (
              <div key={i} className="row" style={{ justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--line)" }}>
                <div>
                  <div style={{ fontWeight: 650 }}>{r.kind}</div>
                  <div className="xs dim">{new Date(r.ts).toLocaleString()}</div>
                </div>
                <div className="num" style={{ fontWeight: 750, color: r.amount >= 0 ? "var(--jade)" : "var(--ember)" }}>
                  {r.amount >= 0 ? "+" : ""}{fmt(r.amount)} TD
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
