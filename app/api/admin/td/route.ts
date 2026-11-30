import { z } from "zod";
import { db, isPrimaryAdmin, isSecondaryAdmin } from "@/lib/db";
import { td } from "@/lib/td-store";
import { needStaffAdmin, bad, ok, logErr } from "@/lib/guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Body = z.object({
  action: z.enum(["deposit", "withdraw", "cap", "defaultCap", "delete"]),
  userId: z.string().max(80).optional(),
  amount: z.number().optional(),
});

export async function GET() {
  const g = await needStaffAdmin(); if (g.res) return g.res;
  const actor = g.user!;
  const primary = isPrimaryAdmin(actor);
  const users = await db.users();
  const caps = await td.caps();
  const def = await td.defaultCap();
  const rows = [];
  for (const u of users) {
    const cap = caps.find(c => c.user_id === u.id)?.weekly_cap ?? def;
    const rounds = await td.rounds(u.id);
    const net = rounds.reduce((acc, r) => acc + (r.payout - r.stake), 0);
    rows.push({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      is_unlimited: u.is_unlimited === true,
      banned: u.banned,
      balance: u.balance,
      cap,
      net: Math.round(net * 100) / 100,
      headroom: Math.round(Math.max(0, cap - net) * 100) / 100,
    });
  }
  const secWithdrawals = primary
    ? await db.secondaryWithdrawals()
    : await db.secondaryWithdrawals(actor.id);

  return ok({
    users: rows,
    defaultCap: def,
    rounds: await td.rounds(),
    audit: await td.audits(),
    secondaryWithdrawals: secWithdrawals,
  });
}

export async function POST(req: Request) {
  const g = await needStaffAdmin(); if (g.res) return g.res;
  try {
    const actor = await db.userById(g.user!.id);
    if (!actor) return bad("Unauthorized", 401);
    const primary = isPrimaryAdmin(actor);
    const secondary = isSecondaryAdmin(actor);
    if (!primary && !secondary) return bad("Forbidden: Admin access required", 403);

    const p = Body.safeParse(await req.json());
    if (!p.success) return bad("Invalid request", 400);
    const { action, userId, amount } = p.data;

    if (action === "defaultCap") {
      if (!primary) return bad("Forbidden: Only primary admin can set default cap", 403);
      const v = Number(amount);
      if (!isFinite(v) || v < 0) return bad("Enter a valid cap", 400);
      await td.setDefaultCap(v);
      await td.log(actor.email, "DEFAULT_CAP", "global", "Default weekly cap set to " + v + " TD");
      return ok({ message: "Default cap updated" });
    }

    if (!userId) return bad("User ID is required", 400);
    const target = await db.userById(userId);
    if (!target) return bad("No account with that ID", 404);
    if (action === "delete") {
      if (target.id === actor.id) return bad("You cannot delete your own account", 400);
      if (secondary && target.role !== "user") {
        return bad("Forbidden: Secondary admin can only delete regular user accounts", 403);
      }
      if (!primary && !secondary) return bad("Forbidden: Admin access required", 403);
      await db.deleteUser(target.id);
      await td.log(actor.email, "DELETE_USER", target.id, "Deleted account " + target.email);
      return ok({ message: "Account deleted permanently" });
    }
    const v = Number(amount);
    if (!isFinite(v) || v <= 0) return bad("Enter a positive amount", 400);

    if (secondary && target.role !== "user") {
      return bad("Forbidden: Secondary admin can only manage regular user accounts", 403);
    }

    if (action === "cap") {
      if (!primary) return bad("Forbidden: Only primary admin can set user cap", 403);
      await td.setCap(userId, v);
      await td.log(actor.email, "SET_CAP", target.email, "Weekly cap set to " + v + " TD");
      return ok({ message: "Weekly cap saved for " + target.name });
    }

    if (action === "deposit") {
      if (primary) {
        const r = await db.post(userId, "DEPOSIT", v, "Issued by primary admin: " + actor.email);
        if (!r.ok) return bad(r.msg, 400);
        await td.log(actor.email, "ISSUED_DEPOSIT", target.email, v + " TD (issued by admin: " + actor.email + ") -> balance " + r.balance);
        return ok({ message: "Credited " + v + " TD to " + target.name, balance: r.balance });
      }
      const tr = await db.transferBetweenUsers(actor.id, userId, v, "Secondary admin credit (" + actor.email + ")", false);
      if (!tr.ok) return bad(tr.msg, 400);
      await td.log(actor.email, "SECONDARY_CREDIT", target.email, v + " TD from " + actor.email + " -> user balance " + tr.toBalance);
      return ok({ message: "Transferred " + v + " TD to " + target.name, balance: tr.toBalance, actorBalance: tr.fromBalance });
    }

    // Withdraw from target user
    if (primary) {
      const r = await db.post(userId, "WITHDRAW", v, "Admin withdraw by " + actor.email);
      if (!r.ok) return bad(r.msg, 400);
      await td.log(actor.email, "WITHDRAW", target.email, v + " TD (by admin: " + actor.email + ") -> balance " + r.balance);
      return ok({ message: "Debited " + v + " TD from " + target.name, balance: r.balance });
    }

    const tr = await db.transferBetweenUsers(userId, actor.id, v, "Secondary admin withdrawal (" + actor.email + ")", true);
    if (!tr.ok) return bad(tr.msg, 400);
    await td.log(actor.email, "SECONDARY_WITHDRAW", target.email, v + " TD to " + actor.email + " -> user balance " + tr.fromBalance);
    return ok({ message: "Withdrew " + v + " TD from " + target.name, balance: tr.fromBalance, actorBalance: tr.toBalance });
  } catch (e) {
    logErr("admin-td", e);
    return bad("Operation failed", 500);
  }
}
