import { LAZYMOON_API } from '@/lib/constants'
import type { Track, PlaylistItem } from '@/lib/types'
import type { PlaylistState } from './types'

interface NeteaseTrackId {
  id: number
}

interface NeteaseArtist {
  name: string
}

interface NeteaseSong {
  id: number
  name?: string
  dt?: number
  ar?: NeteaseArtist[]
  al?: { picUrl?: string }
}

export async function loadNeteasePlaylist(cfg: PlaylistItem): Promise<PlaylistState> {
  let name = cfg.name || '网易云歌单'
  if (!cfg.playlistId) return { id: cfg.id, name, type: 'netease', tracks: [] }

  try {
    // 获取歌单详情
    const detailRes = await fetch(`${LAZYMOON_API}/playlist/detail?id=${cfg.playlistId}`)
    const detailData = await detailRes.json()
    if (detailData.playlist?.name) name = detailData.playlist.name

    const trackIds: number[] = (detailData.playlist?.trackIds || []).map((t: NeteaseTrackId) => t.id)
    if (trackIds.length === 0) return { id: cfg.id, name, type: 'netease', tracks: [] }

    // 批量获取歌曲详情 + 播放 URL
    const [songData, urlData] = await Promise.all([
      fetch(`${LAZYMOON_API}/song/detail?ids=${trackIds.join(',')}`).then(r => r.json()),
      fetch(`${LAZYMOON_API}/song/url/v1?id=${trackIds.join(',')}&level=standard`).then(r => r.json()),
    ])

    const songMap: Record<number, NeteaseSong> = {}
    for (const s of songData.songs || []) songMap[s.id] = s

    // 解析 URL，区分完整版和试听片段
    const urlMap: Record<number, string> = {}
    const trialIds: number[] = []
    for (const u of urlData.data || []) {
      if (!u.url) continue
      const isTrial = u.freeTrialInfo?.start !== undefined
      if (isTrial) trialIds.push(u.id)
      else urlMap[u.id] = u.url
    }

    // 兜底：获取试听或无 URL 的歌曲
    const fallbackIds = [...trackIds.filter(id => !urlMap[id]), ...trialIds]
    if (fallbackIds.length > 0) {
      await Promise.all(fallbackIds.map(async (id) => {
        try {
          const res = await fetch(`${LAZYMOON_API}/song/url/match?id=${id}&level=standard`)
          const data = await res.json()
          if (data.data) urlMap[id] = data.data
        } catch { /* 静默 */ }
      }))
    }

    // 组装 Track 列表
    const tracks: Track[] = trackIds
      .map((songId) => {
        const song = songMap[songId]
        if (!song || !urlMap[songId]) return null
        return {
          id: `netease-${songId}`,
          name: song.name || '未知歌曲',
          url: urlMap[songId],
          duration: Math.round((song.dt || 0) / 1000),
          author: (song.ar || []).map((a: NeteaseArtist) => a.name).join(' / '),
          cover: song.al?.picUrl || null,
          source: 'netease' as const,
          playlistId: cfg.id,
          lrcUrl: `${LAZYMOON_API}/lyric?id=${songId}`,
        }
      })
      .filter(Boolean) as Track[]

    return { id: cfg.id, name, type: 'netease', tracks }
  } catch (err) {
    console.warn('[MusicLoader] loadNeteasePlaylist failed:', err)
    return { id: cfg.id, name, type: 'netease', tracks: [] }
  }
}
