import { MarkdownContent } from '@/components/MarkdownContent'
import { getPostBySlug } from '@/lib/posts'

interface BlogPostProps {
  params: Promise<{ slug: string }>
}

export default async function BlogPost({ params }: BlogPostProps) {
  const { slug } = await params
  const post = getPostBySlug(slug)

  if (!post) {
    return <div className="p-8 text-center text-zinc-500">文章不存在: {slug}</div>
  }

  const { data, content } = post

  return (
    <>
      <article className="animate-fade-in-up-delayed prose prose-gray max-w-none px-4 dark:prose-invert md:px-0">
        {data.cover && (
          <img src={data.cover} alt={data.title || slug} loading="lazy" decoding="async"
            className="w-full rounded-xl object-cover mb-6 transition-all duration-300 hover:scale-105"
            style={{ maxHeight: '400px' }} />
        )}
        <h1 style={{ cursor: 'default', userSelect: 'none', WebkitUserSelect: 'none' }}>
          {data.title || slug}
        </h1>
        {data.description && <p className="lead">{data.description}</p>}
        <MarkdownContent content={content} />
      </article>
    </>
  )
}

export async function generateStaticParams() {
  const { getAllPosts } = await import('@/lib/posts')
  return getAllPosts().map(p => ({ slug: p.slug }))
}
