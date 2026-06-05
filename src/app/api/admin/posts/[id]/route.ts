import type { NextRequest } from "next/server"
import { withHydraAuth } from "@/lib/hydra-auth"
import db from "@/lib/db"
import { formatPost } from "@/lib/posts"

type Context = { params: Promise<{ id: string }> }

// GET /api/admin/posts/:id
export async function GET(request: NextRequest, { params }: Context) {
  const { id } = await params
  const auth = await withHydraAuth(request, undefined)
  if (!auth.ok) return auth.response

  const post = db.prepare("SELECT * FROM posts WHERE id = ?").get(id)
  if (!post) {
    return Response.json({ error: "Post not found", code: "NOT_FOUND" }, { status: 404 })
  }

  return Response.json(formatPost(post))
}

// PUT /api/admin/posts/:id
export async function PUT(request: NextRequest, { params }: Context) {
  const { id } = await params
  const body = await request.json().catch(() => null)
  if (!body) return Response.json({ error: "Invalid JSON" }, { status: 400 })

  const auth = await withHydraAuth(request, body)
  if (!auth.ok) return auth.response

  const existing = db.prepare("SELECT * FROM posts WHERE id = ?").get(id)
  if (!existing) return Response.json({ error: "Post not found", code: "NOT_FOUND" }, { status: 404 })

  const now = new Date().toISOString()
  db.prepare(`
    UPDATE posts SET
      slug = COALESCE(?, slug),
      title = COALESCE(?, title),
      content = COALESCE(?, content),
      excerpt = COALESCE(?, excerpt),
      status = COALESCE(?, status),
      author_name = COALESCE(?, author_name),
      featured_image_url = COALESCE(?, featured_image_url),
      scheduled_for = COALESCE(?, scheduled_for),
      tags = COALESCE(?, tags),
      categories = COALESCE(?, categories),
      seo = COALESCE(?, seo),
      updated_at = ?
    WHERE id = ?
  `).run(
    body.slug ?? null,
    body.title ?? null,
    body.content ?? null,
    body.excerpt ?? null,
    body.status ?? null,
    body.authorName ?? null,
    body.featuredImageUrl ?? null,
    body.scheduledFor ?? null,
    body.tags ? JSON.stringify(body.tags) : null,
    body.categories ? JSON.stringify(body.categories) : null,
    body.seo ? JSON.stringify(body.seo) : null,
    now,
    id,
  )

  const updated = db.prepare("SELECT * FROM posts WHERE id = ?").get(id)
  return Response.json(formatPost(updated))
}

// DELETE /api/admin/posts/:id
export async function DELETE(request: NextRequest, { params }: Context) {
  const { id } = await params
  const auth = await withHydraAuth(request, undefined)
  if (!auth.ok) return auth.response

  const result = db.prepare("DELETE FROM posts WHERE id = ?").run(id)
  if (result.changes === 0) {
    return Response.json({ error: "Post not found", code: "NOT_FOUND" }, { status: 404 })
  }

  return Response.json({ deleted: true, id })
}
