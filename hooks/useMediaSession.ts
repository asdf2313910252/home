'use client'

import { useEffect } from 'react'
import type { Track } from '@/lib/types'

interface UseMediaSessionProps {
  currentTrack: Track | null
  isPlaying: boolean
  currentTime: number
  duration: number
  togglePlay: () => void
  nextTrack: () => void
  prevTrack: () => void
}

export function useMediaSession({
  currentTrack,
  isPlaying,
  currentTime,
  duration,
  togglePlay,
  nextTrack,
  prevTrack,
}: UseMediaSessionProps) {
  useEffect(() => {
    if (!currentTrack || !('mediaSession' in navigator)) return
    let blobUrl: string | undefined
    const c = currentTrack.cover
    if (c && c.startsWith('data:')) {
      try {
        const bin = atob(c.split(',')[1]), mime = c.split(';')[0].split(':')[1]
        const ab = new ArrayBuffer(bin.length), view = new Uint8Array(ab)
        for (let i = 0; i < bin.length; i++) view[i] = bin.charCodeAt(i)
        blobUrl = URL.createObjectURL(new Blob([ab], { type: mime }))
      } catch { blobUrl = c }
    }
    navigator.mediaSession.metadata = new MediaMetadata({
      title: currentTrack.name, artist: currentTrack.author || '', album: '',
      artwork: blobUrl ? [{ src: blobUrl, sizes: '512x512', type: 'image/png' }] : [],
    })
    navigator.mediaSession.setActionHandler('play', togglePlay)
    navigator.mediaSession.setActionHandler('pause', togglePlay)
    navigator.mediaSession.setActionHandler('nexttrack', nextTrack)
    navigator.mediaSession.setActionHandler('previoustrack', prevTrack)
    return () => { if (blobUrl?.startsWith('blob:')) URL.revokeObjectURL(blobUrl) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTrack])

  useEffect(() => {
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused'
  }, [isPlaying])

  useEffect(() => {
    if ('mediaSession' in navigator && duration > 0) {
      navigator.mediaSession.setPositionState?.({ duration, playbackRate: 1, position: Math.min(currentTime, duration) })
    }
  }, [currentTime, duration])
}