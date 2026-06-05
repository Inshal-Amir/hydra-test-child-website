import type { NextRequest } from "next/server"
import { withHydraAuth } from "@/lib/hydra-auth"
import { mockOverview } from "@/lib/mock-analytics"

export async function GET(request: NextRequest) {
  const auth = await withHydraAuth(request, undefined)
  if (!auth.ok) return auth.response

  const url = new URL(request.url)
  const from = url.searchParams.get("from") ?? new Date(Date.now() - 30 * 86400000).toISOString()
  const to = url.searchParams.get("to") ?? new Date().toISOString()

  return Response.json(mockOverview(from, to))
}
