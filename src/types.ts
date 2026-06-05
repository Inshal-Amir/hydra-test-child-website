export type PostStatus = "draft" | "published" | "scheduled"

export type Post = {
  id: string
  slug: string
  title: string
  content: string
  excerpt: string | null
  status: PostStatus
  authorName: string | null
  featuredImageUrl: string | null
  publishedAt: string | null
  scheduledFor: string | null
  tags: string[]
  categories: string[]
  seo: Record<string, unknown> | null
  createdAt: string
  updatedAt: string
}

export type Lead = {
  id: string
  email: string
  source: string
  capturedAt: string
  metadata: Record<string, unknown> | null
}
