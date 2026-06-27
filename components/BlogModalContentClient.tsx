'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { Post } from '@/lib/types'

type ViewMode = 'list' | 'archive' | 'tags'

const PER_PAGE = 5

export function BlogModalContentClient() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [view, setView] = useState<ViewMode>('list')
  const [tag, setTag] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/posts')
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() })
      .then(d => { setPosts(d); setLoading(false) })
      .catch(e => { setError(e.message); setLoading(false) })
  }, [])

  const filtered = query
    ? posts.filter(p =>
        p.title.toLowerCase().includes(query.toLowerCase()) ||
        p.description.toLowerCase().includes(query.toLowerCase()) ||
        p.tags.some(t => t.toLowerCase().includes(query.toLowerCase())))
    : posts

  const totalPages = Math.ceil(filtered.length / PER_PAGE)
  const startIdx = (page - 1) * PER_PAGE
  const paged = filtered.slice(startIdx, startIdx + PER_PAGE)

  const tagCounts = posts.reduce((acc, p) => { p.tags.forEach(t => { acc[t] = (acc[t] || 0) + 1 }); return acc }, {} as Record<string, number>)
  const allTags = Object.keys(tagCounts).sort()
  const taggedPosts = tag ? filtered.filter(p => p.tags.includes(tag)) : filtered

  // 归档分组
  const grouped = filtered.reduce((acc, p) => {
    const key = p.date ? new Date(p.date).toISOString().slice(0, 10) : '未分类'
    if (!acc[key]) acc[key] = []
    acc[key].push(p)
    return acc
  }, {} as Record<string, Post[]>)
  const sortedDates = Object.keys(grouped).sort((a, b) => a === '未分类' ? 1 : b === '未分类' ? -1 : b.localeCompare(a))

  if (loading) return <div className="rounded-3xl border border-zinc-200 bg-zinc-50 px-4 py-5 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">加载中...</div>
  if (error) return <div className="rounded-3xl border border-red-200 bg-red-50 px-4 py-5 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-400">加载失败：{error}</div>
  if (posts.length === 0) return <div className="rounded-3xl border border-zinc-200 bg-zinc-50 px-4 py-5 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">暂无博客</div>

  const btn = (active: boolean) =>
    active
      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
      : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700'

  return (
    <div className="space-y-4 not-prose">
      {/* 视图切换 */}
      <div className="flex gap-2">
        {(['list', 'archive', 'tags'] as ViewMode[]).map(v => (
          <button key={v} onClick={() => { setView(v); setPage(1) }}
            className={`flex-1 rounded-2xl px-3 py-2 text-sm transition ${btn(view === v)}`}>
            {v === 'list' ? '列表' : v === 'archive' ? '归档' : '标签'}
          </button>
        ))}
      </div>

      {/* 搜索框 */}
      <div className="rounded-3xl border border-zinc-200 bg-zinc-100 p-4 dark:border-zinc-800 dark:bg-zinc-950">
        <input type="text" placeholder="搜索文章标题、描述或标签..." value={query}
          onChange={e => { setQuery(e.target.value); setPage(1) }}
          className="w-full rounded-2xl border border-zinc-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-400" />
      </div>

      {/* 列表视图 */}
      {view === 'list' && (
        <>
          <div className="grid grid-cols-1 gap-4">
            {paged.map(post => (
              <article key={post.slug}
                className="group cursor-pointer overflow-hidden rounded-3xl border border-zinc-200 bg-white transition duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-700 dark:hover:bg-zinc-900">
                {post.cover && (
                  <div className="-mx-[1px] -mt-[1px]">
                    <img src={post.cover} alt={post.title} loading="lazy" decoding="async"
                      className="w-full aspect-video object-cover transition-transform duration-200 group-hover:scale-105" />
                  </div>
                )}
                <div className="px-5 pb-5 pt-3">
                  <h3 className="text-base font-semibold text-zinc-900 transition-colors group-hover:text-zinc-950 dark:text-zinc-100 dark:group-hover:text-white">
                    <Link href={`/blog/${post.slug}`} className="block">{post.title}</Link>
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{post.description}</p>
                  <div className="mt-4 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                    <span className="rounded-full border border-zinc-200 bg-zinc-100 px-2 py-1 dark:border-zinc-800 dark:bg-zinc-900">阅读详情</span>
                    <span className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500">{post.slug}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {filtered.length > PER_PAGE && (
            <div className="flex items-center justify-between rounded-3xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="rounded-lg border border-zinc-300 bg-white px-3 py-1 text-sm text-zinc-700 transition disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">← 上一页</button>
              <span className="text-sm text-zinc-600 dark:text-zinc-400">{page} / {totalPages}</span>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="rounded-lg border border-zinc-300 bg-white px-3 py-1 text-sm text-zinc-700 transition disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">下一页 →</button>
            </div>
          )}
        </>
      )}

      {/* 归档视图 */}
      {view === 'archive' && (
        <div className="space-y-6">
          {sortedDates.map(key => (
            <div key={key}>
              {key !== '未分类' && <h3 className="mb-3 text-xl font-semibold text-zinc-900 dark:text-zinc-100">{key.slice(0, 4)}</h3>}
              <div className="ml-4 space-y-3">
                <div className="text-sm font-medium text-zinc-500 dark:text-zinc-400">{key === '未分类' ? '未分类' : key.slice(5)}</div>
                {grouped[key].map(post => (
                  <Link key={post.slug} href={`/blog/${post.slug}`}
                    className="block rounded-xl border border-zinc-200 bg-white p-3 transition hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-700 dark:hover:bg-zinc-900">
                    <h4 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{post.title}</h4>
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">{post.description}</p>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 标签视图 */}
      {view === 'tags' && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {allTags.map(t => (
              <button key={t} onClick={() => setTag(tag === t ? null : t)}
                className={`rounded-full px-3 py-1 text-xs transition ${tag === t ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900' : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700'}`}>
                {t}{tagCounts[t] > 1 ? ` ${tagCounts[t]}` : ''}
              </button>
            ))}
            {tag && (
              <button onClick={() => setTag(null)}
                className="rounded-full bg-red-100 px-3 py-1 text-xs text-red-700 transition hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50">清除筛选</button>
            )}
          </div>
          {tag && (
            <div className="space-y-2">
              {taggedPosts.length === 0
                ? <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-8 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">暂无相关文章</div>
                : taggedPosts.map(post => (
                    <Link key={post.slug} href={`/blog/${post.slug}`}
                      className="block rounded-xl border border-zinc-200 bg-white p-3 transition hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-700 dark:hover:bg-zinc-900">
                      <h4 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{post.title}</h4>
                      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">{post.description}</p>
                    </Link>
                  ))}
            </div>
          )}
          {allTags.length === 0 && (
            <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-8 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">暂无标签</div>
          )}
        </div>
      )}
    </div>
  )
}
