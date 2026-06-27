import type { PlaylistItem } from '@/lib/types'
import type { PlaylistState } from './types'
import { loadLocalPlaylist } from './local'
import { loadNeteasePlaylist } from './netease'

export type { PlaylistState }

const loaders: Record<string, (cfg: PlaylistItem) => Promise<PlaylistState>> = {
  local: loadLocalPlaylist,
  netease: loadNeteasePlaylist,
}

/**
 * 加载歌单
 * 未来扩展：添加新的音乐源只需在 loaders 中注册
 */
export async function loadPlaylist(cfg: PlaylistItem): Promise<PlaylistState> {
  const loader = loaders[cfg.type]
  if (!loader) {
    console.warn(`[MusicLoader] Unknown playlist type: ${cfg.type}`)
    return { id: cfg.id, name: cfg.name || '未知歌单', type: cfg.type as PlaylistState['type'], tracks: [] }
  }
  return loader(cfg)
}

/**
 * 批量加载所有歌单
 */
export async function loadAllPlaylists(configs: PlaylistItem[]): Promise<PlaylistState[]> {
  const results: PlaylistState[] = []
  for (const cfg of configs) {
    results.push(await loadPlaylist(cfg))
  }
  return results
}
