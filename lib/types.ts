export interface Post {
  slug: string
  title: string
  description: string
  date: string | null
  cover: string | null
  tags: string[]
  pinned: boolean
}

export interface LyricLine {
  time: number
  text: string
  translation?: string
  romaji?: string
}

export interface Track {
  id: string
  name: string
  url: string
  duration: number
  author?: string
  isServerFile?: boolean
  cover?: string | null
  source: 'local' | 'netease'
  playlistId: string
  lrcUrl?: string
  lrc?: string
}

export interface PlaylistItem {
  id: string
  type: 'local' | 'netease'
  name?: string
  playlistId?: string
}
