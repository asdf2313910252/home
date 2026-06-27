import { NextResponse } from 'next/server'
import { getAllPosts } from '@/lib/posts'

const CACHE_DURATION = 60_000
let cache: { data: ReturnType<typeof getAllPosts>; timestamp: number } | null = null

export async function GET() {
  if (cache && Date.now() - cache.timestamp < CACHE_DURATION) {
    return NextResponse.json(cache.data, {
      headers: { 'Cache-Control': 'public, max-age=60' },
    })
  }

  const posts = getAllPosts()
  cache = { data: posts, timestamp: Date.now() }
  return NextResponse.json(posts, { headers: { 'Cache-Control': 'public, max-age=60' } })
}
