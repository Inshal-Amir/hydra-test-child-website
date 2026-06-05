import type { NextRequest } from "next/server"
import { randomUUID } from "node:crypto"
import { withHydraAuth } from "@/lib/hydra-auth"
import db from "@/lib/db"

// POST /api/admin/posts — Create post
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null)
  if (!body) {
    return Response.json({ error: "Invalid JSON body", code: "BAD_REQUEST" }, { status: 400 })
  }

  const auth = await withHydraAuth(request, body)
  if (!auth.ok) return auth.response

  const id = `post_${randomUUID()}`
  const now = new Date().toISOString()

  try {
    db.prepare(`
      INSERT INTO posts (
        id, slug, title, content, excerpt, status, author_name,
        featured_image_url, published_at, scheduled_for, tags, categories, seo,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      body.slug,
      body.title,
      body.content,
      body.excerpt ?? null,
      body.status ?? "draft",
      body.authorName ?? null,
      body.featuredImageUrl ?? null,
      body.status === "published" ? now : null,
      body.scheduledFor ?? null,
      JSON.stringify(body.tags ?? []),
      JSON.stringify(body.categories ?? []),
      JSON.stringify(body.seo ?? {}),
      now,
      now,
    )

    const post = db.prepare("SELECT * FROM posts WHERE id = ?").get(id)
    return Response.json(formatPost(post), { status: 201 })
  } catch (error) {
    return Response.json(
      {
        error: error instanceof Error ? error.message : "Failed to create post",
        code: "CREATE_FAILED",
      },
      { status: 500 },
    )
  }
}

// GET /api/admin/posts — List posts
export async function GET(request: NextRequest) {
  const auth = await withHydraAuth(request, undefined)
  if (!auth.ok) return auth.response

  const url = new URL(request.url)
  const status = url.searchParams.get("status")
  const limit = Math.min(Number(url.searchParams.get("limit") ?? 20), 100)
  const offset = Number(url.searchParams.get("offset") ?? 0)
  const search = url.searchParams.get("search")

  let query = "SELECT * FROM posts WHERE 1=1"
  const params: unknown[] = []

  if (status) {
    query += " AND status = ?"
    params.push(status)
  }
  if (search) {
    query += " AND (title LIKE ? OR content LIKE ?)"
    params.push(`%${search}%`, `%${search}%`)
  }

  const totalRow = db.prepare(`SELECT COUNT(*) as count FROM (${query})`).get(...params) as { count: number }
  query += " ORDER BY created_at DESC LIMIT ? OFFSET ?"
  params.push(limit, offset)

  const posts = db.prepare(query).all(...params).map(formatPost)

  return Response.json({
    posts,
    total: totalRow.count,
    limit,
    offset,
  })
}

// biome-ignore lint/suspicious/noExplicitAny: SQLite row shape is dynamic
function formatPost(row: any) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    content: row.content,
    excerpt: row.excerpt,
    status: row.status,
    authorName: row.author_name,
    featuredImageUrl: row.featured_image_url,
    publishedAt: row.published_at,
    scheduledFor: row.scheduled_for,
    tags: row.tags ? JSON.parse(row.tags) : [],
    categories: row.categories ? JSON.parse(row.categories) : [],
    seo: row.seo ? JSON.parse(row.seo) : null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export { formatPost }
