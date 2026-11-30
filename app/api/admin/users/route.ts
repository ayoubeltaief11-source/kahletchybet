import { z } from "zod";
import { db, type Role } from "@/lib/db";
import { needPrimaryAdmin, bad, ok } from "@/lib/guard";

export const dynamic = "force-dynamic";

const Body = z.object({
  id: z.string(),
  action: z.enum(["ban", "unban", "role", "credit", "debit"]),
  value: z.union([z.string(), z.number()]).optional(),
});

export async function GET() {
  const g = await needPrimaryAdmin(); if (g.res) return g.res;
  const users = await db.users();
  const rows = [];
  for (const u of users) {
    rows.push({
      id: u.id,
      email: u.email,
      name: u.name,
      role: u.role,
      is_unlimited: u.is_unlimited === true,
      avatar: u.avatar,
      balance: u.balance,
      banned: u.banned,
      must_change_password: u.must_change_password === true,
      created: u.created,
      bets: (await db.bets(u.id)).length,
    });
  }
  return ok({ users: rows });
}

export async function POST(req: Request) {
  const g = await needPrimaryAdmin(); if (g.res) return g.res;
  const p = Body.safeParse(await req.json());
  if (!p.success) return bad("Invalid action", 400);
  const { id, action, value } = p.data;
  const target = await db.userById(id);
  if (!target) return bad("User not found", 404);
  if (action === "ban") await db.patchUser(id, { banned: true });
  if (action === "unban") await db.patchUser(id, { banned: false });
  if (action === "role") {
    if (id === g.user!.id) return bad("You cannot change your own role", 400);
    const nextRole: Role =
      value === "primary_admin" || value === "admin"
        ? "primary_admin"
        : value === "secondary_admin"
        ? "secondary_admin"
        : "user";
    await db.patchUser(id, { role: nextRole, is_unlimited: nextRole === "primary_admin" });
  }
  if (action === "credit" || action === "debit") {
    const amt = Number(value);
    if (!isFinite(amt) || amt <= 0) return bad("Enter a positive amount", 400);
    const r = await db.post(id, "ADJUST", action === "credit" ? amt : -amt, "Primary admin adjustment");
    if (!r.ok) return bad(r.msg, 400);
  }
  const users = await db.users();
  return ok({
    users: users.map(u => ({
      id: u.id,
      email: u.email,
      name: u.name,
      role: u.role,
      is_unlimited: u.is_unlimited === true,
      avatar: u.avatar,
      balance: u.balance,
      banned: u.banned,
      must_change_password: u.must_change_password === true,
      created: u.created,
    })),
  });
}
