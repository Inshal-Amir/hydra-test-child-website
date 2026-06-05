import type { NextRequest } from "next/server"
import { withHydraAuth } from "@/lib/hydra-auth"
import db from "@/lib/db"
import { formatPost } from "@/lib/posts"

type Context = { params: Promise<{ id: string }> }

export async function POST(request: NextRequest, { params }: Context) {
  const { id } = await params
  const auth = await withHydraAuth(request, undefined)
  if (!auth.ok) return auth.response

  const now = new Date().toISOString()
  const result = db.prepare(`
    UPDATE posts SET status = 'published', published_at = ?, updated_at = ?
    WHERE id = ?
  `).run(now, now, id)

  if (result.changes === 0) {
    return Response.json({ error: "Post not found", code: "NOT_FOUND" }, { status: 404 })
  }

  const post = db.prepare("SELECT * FROM posts WHERE id = ?").get(id)
  return Response.json(formatPost(post))
}
