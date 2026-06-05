import { notFound } from "next/navigation"
import Link from "next/link"
import db from "@/lib/db"

export const dynamic = "force-dynamic"

type Props = { params: Promise<{ slug: string }> }

export default async function BlogPost({ params }: Props) {
  const { slug } = await params
  // biome-ignore lint/suspicious/noExplicitAny: SQLite row shape is dynamic
  const post = db.prepare("SELECT * FROM posts WHERE slug = ? AND status = 'published'").get(slug) as any

  if (!post) notFound()

  return (
    <main className="min-h-screen bg-zinc-50 p-8">
      <article className="max-w-3xl mx-auto">
        <Link href="/" className="text-sm text-zinc-500 hover:text-zinc-900">
          ← Back to home
        </Link>
        <header className="py-8 border-b border-zinc-200">
          <h1 className="text-4xl font-bold tracking-tight text-zinc-900">{post.title}</h1>
          {post.excerpt && <p className="text-zinc-600 mt-2 text-lg">{post.excerpt}</p>}
          <p className="text-xs text-zinc-400 mt-4">
            By {post.author_name ?? "Anonymous"} · {post.published_at ? new Date(post.published_at).toLocaleDateString() : ""}
          </p>
        </header>
        <div className="prose prose-zinc mt-8 max-w-none">
          <pre className="whitespace-pre-wrap font-sans text-zinc-700">{post.content}</pre>
        </div>
      </article>
    </main>
  )
}
