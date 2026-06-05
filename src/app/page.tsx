import Link from "next/link"
import db from "@/lib/db"

export const dynamic = "force-dynamic"

export default function HomePage() {
  const posts = db
    .prepare("SELECT * FROM posts WHERE status = 'published' ORDER BY published_at DESC LIMIT 10")
    // biome-ignore lint/suspicious/noExplicitAny: SQLite row shape is dynamic
    .all() as any[]

  return (
    <main className="min-h-screen bg-zinc-50 p-8">
      <div className="max-w-3xl mx-auto">
        <header className="py-8 border-b border-zinc-200">
          <h1 className="text-4xl font-bold tracking-tight text-zinc-900">ForexPro Demo</h1>
          <p className="text-zinc-600 mt-2">
            A Hydra-compatible website demonstrating the integration platform.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-medium">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Connected to Hydra
          </div>
        </header>

        <section className="py-8">
          <h2 className="text-xl font-semibold text-zinc-900 mb-4">Recent posts</h2>
          {posts.length === 0 ? (
            <p className="text-zinc-500">No posts yet.</p>
          ) : (
            <ul className="space-y-4">
              {posts.map((post) => (
                <li key={post.id} className="border-b border-zinc-200 pb-4">
                  <Link href={`/blog/${post.slug}`} className="block hover:opacity-80">
                    <h3 className="text-lg font-medium text-zinc-900">{post.title}</h3>
                    {post.excerpt && <p className="text-zinc-600 mt-1">{post.excerpt}</p>}
                    <p className="text-xs text-zinc-400 mt-2">
                      {post.published_at ? new Date(post.published_at).toLocaleDateString() : ""}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <footer className="py-8 border-t border-zinc-200 text-xs text-zinc-500">
          Powered by Hydra Marketing Agent · Demo site
        </footer>
      </div>
    </main>
  )
}
