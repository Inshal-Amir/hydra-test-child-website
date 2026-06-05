// Shared helper for shaping SQLite post rows into the API response format.
// Lives in lib/ (not a route file) because Next.js route modules may only
// export HTTP-method handlers and a small set of config fields.

// biome-ignore lint/suspicious/noExplicitAny: SQLite row shape is dynamic
export function formatPost(row: any) {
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
