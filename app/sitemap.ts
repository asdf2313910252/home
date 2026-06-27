import type { MetadataRoute } from 'next'
import { WEBSITE_URL } from '@/lib/constants'
import { getAllPosts } from '@/lib/posts'

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts()

  const postEntries: MetadataRoute.Sitemap = posts.map(post => ({
    url: `${WEBSITE_URL}/blog/${post.slug}`,
    lastModified: post.date ? new Date(post.date) : new Date(),
  }))

  return [
    {
      url: WEBSITE_URL,
      lastModified: new Date(),
    },
    {
      url: `${WEBSITE_URL}/blog`,
      lastModified: new Date(),
    },
    ...postEntries,
  ]
}
