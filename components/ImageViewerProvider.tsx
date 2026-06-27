'use client'

import React, { createContext, useContext, useState, useCallback } from 'react'
import { ImageViewer } from './ImageViewer'

interface ImageViewerContextValue {
  openViewer: (src: string, alt: string) => void
}

const ImageViewerContext = createContext<ImageViewerContextValue | null>(null)

export function useImageViewer(): ImageViewerContextValue {
  const ctx = useContext(ImageViewerContext)
  if (!ctx) throw new Error('useImageViewer must be used within ImageViewerProvider')
  return ctx
}

export function ImageViewerProvider({ children }: { children: React.ReactNode }) {
  const [src, setSrc] = useState('')
  const [alt, setAlt] = useState('')
  const [isOpen, setIsOpen] = useState(false)

  const openViewer = useCallback((imageSrc: string, imageAlt: string) => {
    setSrc(imageSrc)
    setAlt(imageAlt)
    setIsOpen(true)
  }, [])

  return (
    <ImageViewerContext.Provider value={{ openViewer }}>
      {children}
      {isOpen && (
        <ImageViewer src={src} alt={alt} onClose={() => setIsOpen(false)} />
      )}
    </ImageViewerContext.Provider>
  )
}
