import type { NextRequest } from "next/server"
import { withHydraAuth } from "@/lib/hydra-auth"

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}))
  const auth = await withHydraAuth(request, body)
  if (!auth.ok) return auth.response

  const scope = body.scope ?? "all"

  // In a real implementation, this would clear actual caches.
  // For demo, we just acknowledge.
  return Response.json({
    cleared: true,
    scope,
    entriesCleared: 0,
  })
}
