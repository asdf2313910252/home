import type { Track } from '@/lib/types'

export interface PlaylistState {
  id: string
  name: string
  type: 'local' | 'netease'
  tracks: Track[]
}
