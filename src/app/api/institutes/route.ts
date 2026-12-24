import { ACTIONS } from "@/lib/institutes";
import { signedBySkillTek } from "@/lib/skilltek-door";

const answer = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

/** The SkillTek admin portal talks to this address, server to server. Everybody else gets 401. */
export async function POST(req: Request) {
  try {
    const body = await req.text();
    if (body.length > 20_000 || !(await signedBySkillTek(req.headers.get("authorization"), body))) return answer({ error: "Not allowed." }, 401);
    const { action, data } = JSON.parse(body) as { action?: unknown; data?: unknown };
    const run = ACTIONS.get(String(action));
    if (!run) return answer({ error: "Unknown action." }, 400);
    return answer(await run(data && typeof data === "object" ? (data as Record<string, unknown>) : {}));
  } catch (error) {
    console.error("[institutes]", error);
    return answer({ error: "Academy Dost could not do this now. Please try again in a minute." }, 500);
  }
}
