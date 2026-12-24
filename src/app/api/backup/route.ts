import { backup } from "@/lib/backup";

/** Called every night by a timer on the hosting. It answers with one word and never with data. */
export async function POST() {
  try {
    return Response.json({ backup: await backup() }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[backup]", error);
    return Response.json({ backup: "failed" }, { status: 500 });
  }
}
