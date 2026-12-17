import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { parse as parseYaml } from 'yaml'
import { remark } from 'remark'
import html from 'remark-html'

const BLOG_DIR = join(process.cwd(), 'content', 'blog')

/**
 * Minimal front-matter parser. Replaces the unmaintained `gray-matter`, whose
 * pinned `js-yaml@3` carried a merge-key DoS advisory. Splits a leading `---`
 * YAML block and parses it with the maintained `yaml` package (YAML 1.2).
 */
function matter(raw: string): { data: Record<string, any>; content: string } {
  const input = raw.replace(/^\uFEFF/, '') // strip BOM
  const match = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*\r?\n?/.exec(input)
  if (!match) return { data: {}, content: input }
  const data = (parseYaml(match[1]) as Record<string, any>) ?? {}
  return { data, content: input.slice(match[0].length) }
}

/** Category filter tabs for the blog. 'All' is a UI-only pseudo-category. */
export const BLOG_CATEGORIES = [
  'All',
  'ADHD & Neurodiversity',
  'Dyslexia',
  'Tech & AI',
  'Creativity',
  'Personal',
] as const

export type BlogCategory = (typeof BLOG_CATEGORIES)[number]

export interface PostMeta {
  slug: string
  title: string
  date: string
  category: string
  tags: string[]
  excerpt: string
  author?: string
  dateInferred?: boolean
  /** `published: false` in the front matter hides a post everywhere public. */
  published: boolean
}

export interface Post extends PostMeta {
  contentHtml: string
}

function toMeta(file: string): PostMeta {
  const { data } = matter(readFileSync(join(BLOG_DIR, file), 'utf8'))
  return {
    slug: data.slug ?? file.replace(/\.md$/, ''),
    title: data.title ?? file.replace(/\.md$/, ''),
    date: data.date ?? '',
    category: data.category ?? 'Personal',
    tags: data.tags ?? [],
    excerpt: data.excerpt ?? '',
    author: data.author,
    dateInferred: data.date_inferred ?? false,
    published: data.published !== false,
  }
}

/** All published posts, newest first. Posts with `published: false` are left out. */
export function getAllPosts(): PostMeta[] {
  if (!existsSync(BLOG_DIR)) return []
  return readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith('.md'))
    .map(toMeta)
    .filter((p) => p.published)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
}

/** Posts filtered by category ('All' or undefined returns everything). */
export function getPostsByCategory(category?: string): PostMeta[] {
  const all = getAllPosts()
  if (!category || category === 'All') return all
  return all.filter((p) => p.category === category)
}

/** A single post with rendered HTML, or null if not found. */
export async function getPostBySlug(slug: string): Promise<Post | null> {
  const file = join(BLOG_DIR, `${slug}.md`)
  if (!existsSync(file)) return null
  const { data, content } = matter(readFileSync(file, 'utf8'))
  if (data.published === false) return null
  const processed = await remark().use(html).process(content)
  return {
    ...toMeta(`${slug}.md`),
    slug: data.slug ?? slug,
    contentHtml: processed.toString(),
  }
}

/** Up to `limit` other posts in the same category. */
export function getRelatedPosts(
  slug: string,
  category: string,
  limit = 3,
): PostMeta[] {
  return getAllPosts()
    .filter((p) => p.slug !== slug && p.category === category)
    .slice(0, limit)
}
