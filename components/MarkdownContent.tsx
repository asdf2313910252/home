'use client'

import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkBreaks from 'remark-breaks'
import { useImageViewer } from './ImageViewerProvider'

interface MarkdownContentProps {
  content: string
}

export function MarkdownContent({ content }: MarkdownContentProps) {
  const { openViewer } = useImageViewer()

  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm, remarkBreaks]}
      components={{
        img: ({ src, alt }) => {
          const srcStr = typeof src === 'string' ? src : '';
          const finalSrc = srcStr.startsWith('/') ? srcStr : `/${srcStr}`;
          return (
            <img
              src={finalSrc}
              alt={alt}
              className="w-full rounded-xl object-cover my-6 transition-all duration-300 hover:scale-105"
              style={{ maxHeight: '400px', cursor: 'pointer' }}
              onClick={() => openViewer(finalSrc, alt || '')}
            />
          );
        },
      }}
    >
      {content}
    </ReactMarkdown>
  )
}
