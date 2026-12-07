const fs = require("fs");

// A) إعادة كتابة balance-context.tsx كاملاً (نسخة سليمة موثقة)
const ctx = `"use client";

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";

interface BalanceContextType {
  balance: number;
  loading: boolean;
  error: string | null;
  updateBalance: (delta: number) => Promise<void>;
  refreshBalance: () => Promise<void>;
}

const BalanceContext = createContext<BalanceContextType | null>(null);

export function BalanceProvider({ children }: { children: ReactNode }) {
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBalance = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/wallet", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load balance");
      const data = await res.json();
      if (typeof data.balance === "number") setBalance(data.balance);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchBalance(); }, [fetchBalance]);

  // delta signed: negative => debit (bet), positive => credit (win). Zero ignored.
  const updateBalance = useCallback(async (delta: number) => {
    const d = Math.round(delta * 100) / 100;
    if (!isFinite(d) || d === 0) return;
    try {
      const res = await fetch("/api/wallet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: Math.abs(d), kind: d < 0 ? "bet" : "win" }),
      });
      if (!res.ok) throw new Error("Failed to update balance");
      const data = await res.json();
      if (typeof data.newBalance === "number") setBalance(data.newBalance);
      else setBalance(function (b) { return Math.round((b + d) * 100) / 100; });
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  }, []);

  const refreshBalance = useCallback(async () => { await fetchBalance(); }, [fetchBalance]);

  return (
    <BalanceContext.Provider value={{ balance, loading, error, updateBalance, refreshBalance }}>
      {children}
    </BalanceContext.Provider>
  );
}

export function useBalance() {
  const ctx = useContext(BalanceContext);
  if (!ctx) throw new Error("useBalance must be used within BalanceProvider");
  return ctx;
}
`;
fs.writeFileSync("lib/balance-context.tsx", ctx, "utf8");
console.log("OK balance-context rewritten");

// B) حذف سطر المزامنة القاتل من كل الألعاب
let n = 0;
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
  const p = dir + "/" + e.name;
  if (e.isDirectory()) return walk(p);
  if (!e.name.endsWith(".tsx")) return;
  let t = fs.readFileSync(p, "utf8");
  const before = t;
  t = t.replace(/[ \t]*useEffect\(function \(\) \{ if \(me\) setBal\(me\.balance\); \}, \[me\]\);[ \t]*\r?\n/g, "");
  t = t.replace(/[ \t]*useEffect\(function \(\) \{ if \(me\) updateBalance\(me\.balance\); \}, \[me\]\);[ \t]*\r?\n/g, "");
  if (t !== before) { fs.writeFileSync(p, t, "utf8"); n++; console.log("cleaned " + p); }
});
walk("src/kb3");
console.log("cleaned files: " + n);
