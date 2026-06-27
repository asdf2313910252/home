import type { Track, PlaylistItem } from '@/lib/types'
import type { PlaylistState } from './types'

interface LocalTrackRaw {
  id: string
  name: string
  url: string
  duration: number
  author?: string
  cover?: string | null
}

export async function loadLocalPlaylist(cfg: PlaylistItem): Promise<PlaylistState> {
  try {
    const res = await fetch('/api/music', { cache: 'no-store' })
    const data = await res.json()
    const tracks: Track[] = (data.tracks || []).map((t: LocalTrackRaw) => ({
      ...t,
      source: 'local' as const,
      playlistId: cfg.id,
    }))
    return { id: cfg.id, name: '本地音乐', type: 'local', tracks }
  } catch {
    return { id: cfg.id, name: '本地音乐', type: 'local', tracks: [] }
  }
}
