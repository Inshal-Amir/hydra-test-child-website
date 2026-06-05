import type { NextRequest } from "next/server"
import { withHydraAuth } from "@/lib/hydra-auth"

export async function GET(request: NextRequest) {
  const auth = await withHydraAuth(request, undefined)
  if (!auth.ok) return auth.response

  return Response.json({
    lastSync: new Date().toISOString(),
    pendingActions: 0,
    inProgressActions: 0,
    errors: [],
  })
}
