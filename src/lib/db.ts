import Database from "better-sqlite3"
import { mkdirSync, existsSync } from "node:fs"
import { dirname } from "node:path"

const DB_FILE = process.env.DATABASE_FILE ?? "./data/site.db"
const IS_PRODUCTION = process.env.NODE_ENV === "production" && process.env.VERCEL === "1"

// Vercel serverless = use in-memory DB (re-seeds on each cold start)
// Local dev = persistent file
const dbPath = IS_PRODUCTION ? ":memory:" : DB_FILE

if (!IS_PRODUCTION && !existsSync(dirname(DB_FILE))) {
  mkdirSync(dirname(DB_FILE), { recursive: true })
}

export const db = new Database(dbPath)
db.pragma("journal_mode = WAL")

// Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS posts (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    excerpt TEXT,
    status TEXT NOT NULL DEFAULT 'draft',
    author_name TEXT,
    featured_image_url TEXT,
    published_at TEXT,
    scheduled_for TEXT,
    tags TEXT,
    categories TEXT,
    seo TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS leads (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL,
    source TEXT NOT NULL,
    captured_at TEXT NOT NULL DEFAULT (datetime('now')),
    metadata TEXT
  );

  CREATE INDEX IF NOT EXISTS idx_posts_status ON posts(status);
  CREATE INDEX IF NOT EXISTS idx_posts_slug ON posts(slug);
`)

// Seed sample data if empty (useful for demo)
const postCount = db.prepare("SELECT COUNT(*) as count FROM posts").get() as { count: number }
if (postCount.count === 0) {
  const seed = db.prepare(`
    INSERT INTO posts (id, slug, title, content, excerpt, status, author_name, published_at, tags)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  seed.run(
    "post_001",
    "welcome-to-our-blog",
    "Welcome to ForexPro Demo",
    "# Welcome\n\nThis is a Hydra-compatible website demonstrating the API integration.",
    "Demo post showing the Hydra integration in action",
    "published",
    "Demo Author",
    new Date().toISOString(),
    JSON.stringify(["demo", "hydra", "welcome"]),
  )
}

export default db
