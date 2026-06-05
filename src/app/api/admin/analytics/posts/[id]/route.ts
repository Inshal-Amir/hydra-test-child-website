import type { NextRequest } from "next/server"
import { withHydraAuth } from "@/lib/hydra-auth"
import { mockPostStats } from "@/lib/mock-analytics"

type Context = { params: Promise<{ id: string }> }

export async function GET(request: NextRequest, { params }: Context) {
  const { id } = await params
  const auth = await withHydraAuth(request, undefined)
  if (!auth.ok) return auth.response

  return Response.json(mockPostStats(id))
}
