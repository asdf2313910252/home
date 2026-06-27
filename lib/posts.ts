import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import type { Post } from '@/lib/types'
import { normalizeCover } from '@/lib/cover'

const BLOG_DIR = path.join(process.cwd(), 'app/blog')

function scanMdFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  const files: string[] = []
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...scanMdFiles(full))
    } else if (entry.name.endsWith('.md') || entry.name.endsWith('.mdx')) {
      files.push(full)
    }
  }
  return files
}

export function getAllPosts(): Post[] {
  if (!fs.existsSync(BLOG_DIR)) return []

  const posts = scanMdFiles(BLOG_DIR).map((filePath) => {
    const source = fs.readFileSync(filePath, 'utf-8')
    const { data } = matter(source)
    const slug = path.relative(BLOG_DIR, filePath).replace(/\.mdx?$/, '')
    return {
      slug,
      title: data.title || slug,
      description: data.description || '暂无描述',
      date: data.date || null,
      cover: normalizeCover(data.cover),
      tags: data.tags || [],
      pinned: data.pinned || false,
    }
  })

  posts.sort((a, b) => {
    if (a.pinned && !b.pinned) return -1
    if (!a.pinned && b.pinned) return 1
    return a.slug.localeCompare(b.slug)
  })

  return posts
}

export function getPostBySlug(slug: string): { data: Post; content: string } | null {
  // 支持子目录 slug，如 'react/3'
  const decoded = decodeURIComponent(slug)
  const patterns = [`.md`, `.mdx`]
  for (const ext of patterns) {
    const filePath = path.join(BLOG_DIR, `${decoded}${ext}`)
    if (fs.existsSync(filePath)) {
      const source = fs.readFileSync(filePath, 'utf-8')
      const { data, content } = matter(source)
      return {
        data: {
          slug: decoded,
          title: data.title || decoded,
          description: data.description || '暂无描述',
          date: data.date || null,
          cover: normalizeCover(data.cover),
          tags: data.tags || [],
          pinned: data.pinned || false,
        },
        content,
      }
    }
  }
  return null
}
