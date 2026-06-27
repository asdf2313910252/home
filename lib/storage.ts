export function loadLocal<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = localStorage.getItem(key)
    return raw !== null ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function saveLocal(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch {}
}

export const LS_KEYS = {
  INDEX: 'localMusicCurrentIndex',
  TIME: 'localMusicCurrentTime',
  VOLUME: 'localMusicVolume',
  PLAYING: 'localMusicIsPlaying',
  MODE: 'localMusicPlayMode',
  PLAYLIST: 'localMusicActivePlaylist',
} as const
