const fs = require("fs");
const path = "app/api/auth/skip-password-prompt/route.ts";
const body = `import { db } from "@/lib/db";
import { needUser, ok, bad, logErr } from "@/lib/guard";

export const dynamic = "force-dynamic";

export async function POST() {
  const g = await needUser();
  if (g.res) return g.res;
  try {
    await db.patchUser(g.user!.id, { password_prompt_shown: true } as any);
    return ok({ ok: true });
  } catch (e) {
    logErr("skip-prompt", e);
    return bad("Failed to record skip", 500);
  }
}
`;
fs.writeFileSync(path, body, "utf8");
console.log("CREATED " + path);
