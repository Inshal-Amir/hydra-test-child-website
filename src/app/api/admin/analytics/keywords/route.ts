import type { NextRequest } from "next/server"
import { withHydraAuth } from "@/lib/hydra-auth"
import { mockKeywords } from "@/lib/mock-analytics"

export async function GET(request: NextRequest) {
  const auth = await withHydraAuth(request, undefined)
  if (!auth.ok) return auth.response

  return Response.json(mockKeywords())
}
