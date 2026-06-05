import type { NextRequest } from "next/server"
import { withHydraAuth } from "@/lib/hydra-auth"
import db from "@/lib/db"

export async function GET(request: NextRequest) {
  const auth = await withHydraAuth(request, undefined)
  if (!auth.ok) return auth.response

  const url = new URL(request.url)
  const limit = Math.min(Number(url.searchParams.get("limit") ?? 50), 100)

  const leads = db.prepare("SELECT * FROM leads ORDER BY captured_at DESC LIMIT ?").all(limit)
  const totalRow = db.prepare("SELECT COUNT(*) as count FROM leads").get() as { count: number }

  return Response.json({
    // biome-ignore lint/suspicious/noExplicitAny: SQLite row shape is dynamic
    leads: leads.map((l: any) => ({
      id: l.id,
      email: l.email,
      source: l.source,
      capturedAt: l.captured_at,
      metadata: l.metadata ? JSON.parse(l.metadata) : null,
    })),
    total: totalRow.count,
  })
}
