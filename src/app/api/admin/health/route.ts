import type { NextRequest } from "next/server"
import { withHydraAuth } from "@/lib/hydra-auth"
import db from "@/lib/db"

const SERVER_START_TIME = Date.now()

export async function GET(request: NextRequest) {
  // GET has no body — pass undefined
  const auth = await withHydraAuth(request, undefined)
  if (!auth.ok) return auth.response

  // Verify DB is reachable
  let dbStatus: "ok" | "error" = "ok"
  try {
    db.prepare("SELECT 1").get()
  } catch {
    dbStatus = "error"
  }

  const uptime = Math.floor((Date.now() - SERVER_START_TIME) / 1000)

  return Response.json({
    status: dbStatus === "ok" ? "ok" : "degraded",
    version: process.env.SITE_VERSION ?? "1.0.0",
    uptime,
    database: dbStatus,
    timestamp: new Date().toISOString(),
  })
}
