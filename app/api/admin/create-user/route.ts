import { z } from "zod";
import { db, hashPassword, nid, now, isPrimaryAdmin, isSecondaryAdmin, type Role } from "@/lib/db";
import { needStaffAdmin, bad, ok, logErr } from "@/lib/guard";

export const dynamic = "force-dynamic";

const Body = z.object({
  name: z.string().min(2).max(50),
  email: z.string().email(),
  password: z.string().min(6).max(100),
  role: z.enum(["user", "secondary_admin", "primary_admin"]).default("user"),
});

export async function POST(req: Request) {
  const g = await needStaffAdmin(); if (g.res) return g.res;
  try {
    const actor = await db.userById(g.user!.id);
    if (!actor) return bad("Unauthorized", 401);

    const p = Body.safeParse(await req.json());
    if (!p.success) return bad("Invalid request: " + p.error.message, 400);
    const { name, email, password, role: requestedRole } = p.data;

    if (isSecondaryAdmin(actor)) {
      if (requestedRole !== "user") {
        return bad("Forbidden: Secondary admin can only create regular user accounts", 403);
      }
    } else if (!isPrimaryAdmin(actor)) {
      return bad("Forbidden: Admin access required", 403);
    }

    const existing = await db.userByEmail(email);
    if (existing) return bad("Email already registered", 409);

    const assignedRole: Role = requestedRole;
    const hashed = hashPassword(password);
    const id = nid();
    await db.createUser({
      id,
      email: email.trim().toLowerCase(),
      name: name.trim(),
      password: hashed,
      role: assignedRole,
      avatar: "bolt",
      balance: 0,
      is_unlimited: assignedRole === "primary_admin",
      must_change_password: true,
      password_prompt_shown: false,
      banned: false,
      created: now(),
    });
    return ok({ message: "Account created successfully", userId: id, role: assignedRole });
  } catch (e) {
    logErr("create-user", e);
    return bad("Failed to create account", 500);
  }
}
