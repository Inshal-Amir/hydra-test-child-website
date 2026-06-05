import type { NextRequest } from "next/server"
import { randomUUID } from "node:crypto"
import db from "@/lib/db"

// POST /api/public/newsletter — public newsletter signup (no HMAC; captures a lead)
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null)
  const email = typeof body?.email === "string" ? body.email.trim() : ""

  // Minimal email validation
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: "A valid email is required", code: "BAD_REQUEST" }, { status: 400 })
  }

  const id = `lead_${randomUUID()}`
  const source = typeof body?.source === "string" ? body.source : "newsletter"
  const metadata = body?.metadata ? JSON.stringify(body.metadata) : null

  db.prepare(`
    INSERT INTO leads (id, email, source, metadata)
    VALUES (?, ?, ?, ?)
  `).run(id, email, source, metadata)

  return Response.json({ subscribed: true, id }, { status: 201 })
}
