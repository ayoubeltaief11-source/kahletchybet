import { NextResponse } from "next/server";
import { currentUser } from "./auth";
import { isPrimaryAdmin, isSecondaryAdmin, isAnyAdmin } from "./db";

export async function needUser() {
  const u = await currentUser();
  if (!u) return { user: null, res: NextResponse.json({ ok: false, error: "Authentication required" }, { status: 401 }) };
  return { user: u, res: null };
}

export async function needPrimaryAdmin() {
  const u = await currentUser();
  if (!u) return { user: null, res: NextResponse.json({ ok: false, error: "Authentication required" }, { status: 401 }) };
  if (!isPrimaryAdmin(u)) {
    return { user: null, res: NextResponse.json({ ok: false, error: "Forbidden: Primary administrator role required" }, { status: 403 }) };
  }
  return { user: u, res: null };
}

export async function needStaffAdmin() {
  const u = await currentUser();
  if (!u) return { user: null, res: NextResponse.json({ ok: false, error: "Authentication required" }, { status: 401 }) };
  if (!isAnyAdmin(u)) {
    return { user: null, res: NextResponse.json({ ok: false, error: "Forbidden: Administrator role required" }, { status: 403 }) };
  }
  return { user: u, res: null };
}

export const needAdmin = needPrimaryAdmin;
export const isSecondary = isSecondaryAdmin;

export function bad(msg: string, code = 400) { return NextResponse.json({ ok: false, error: msg }, { status: code }); }
export function ok(data: unknown) { return NextResponse.json({ ok: true, ...(data as object) }); }
export function logErr(scope: string, e: unknown) { console.error(`[vortex:${scope}]`, e instanceof Error ? e.message : e); }
