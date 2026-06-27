'use client'

import { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { loadLocal, saveLocal, LS_KEYS } from '@/lib/storage'
import { MUSIC_PLAYLISTS } from '@/app/toggle/config'
import { loadAllPlaylists } from '@/lib/loaders'
import type { Track, LyricLine } from '@/lib/types'
import type { PlaylistState } from '@/lib/loaders/types'

export type PlayMode = 'sequence' | 'shuffle' | 'loopAll' | 'loopOne'

let globalAudio: HTMLAudioElement | null = null

function getAudio(): HTMLAudioElement {
  if (!globalAudio) {
    globalAudio = new Audio()
    globalAudio.preload = 'metadata'
  }
  return globalAudio
}

// === LRC 解析 ===
function parseLrc(lrcText: string): LyricLine[] {
  if (!lrcText || lrcText.length > 30000) return []
  const lines = lrcText.split(/\r?\n/)
  const result: LyricLine[] = []
  for (const line of lines) {
    const matches = [...line.matchAll(/\[(\d{2,}):(\d{2})(?:[.:](\d{2,3}))?\]/g)]
    if (matches.length === 0) continue
    const text = line.replace(/\[\d{2,}:\d{2}(?:[.:]\d{2,3})?\]/g, '').trim()
    if (!text) continue
    for (const match of matches) {
      const min = parseInt(match[1])
      const sec = parseInt(match[2])
      const ms = match[3] ? parseInt(match[3]) : 0
      const divisor = match[3] && match[3].length === 3 ? 1000 : 100
      result.push({ time: min * 60 + sec + ms / divisor, text })
    }
  }
  return result.sort((a, b) => a.time - b.time)
}

// === 播放索引计算 ===
function getNextIndex(current: number, total: number, mode: PlayMode): number | null {
  if (mode === 'shuffle') return Math.floor(Math.random() * total)
  const next = current + 1
  if (next >= total) return mode === 'loopAll' ? 0 : null
  return next
}

function getPrevIndex(current: number, total: number, mode: PlayMode): number {
  if (mode === 'shuffle') return Math.floor(Math.random() * total)
  return (current - 1 + total) % total
}

export function useAudioPlayback() {
  // 歌单
  const [playlists, setPlaylists] = useState<PlaylistState[]>([])
  const [activePlaylistId, setActivePlaylistId] = useState(() => {
    const saved = loadLocal(LS_KEYS.PLAYLIST, '')
    return saved || MUSIC_PLAYLISTS[0]?.id || ''
  })
  // 播放歌单（与浏览歌单分离，切换 Tab 不中断播放）
  const [playingPlaylistId, setPlayingPlaylistId] = useState(() => {
    const saved = loadLocal(LS_KEYS.PLAYLIST, '')
    return saved || MUSIC_PLAYLISTS[0]?.id || ''
  })

  // 播放状态
  const [currentTrackIndex, setCurrentTrackIndex] = useState(() => loadLocal(LS_KEYS.INDEX, -1))
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(() => loadLocal(LS_KEYS.VOLUME, 0.7))
  const [playMode, setPlayMode] = useState<PlayMode>(() => loadLocal(LS_KEYS.MODE, 'sequence'))
  const [loading, setLoading] = useState(false)
  const [coverRefresh, setCoverRefresh] = useState(0)

  // 歌词
  const [lyricLines, setLyricLines] = useState<LyricLine[]>([])

  const audioRef = useRef<HTMLAudioElement | null>(null)
  const progressRef = useRef<HTMLInputElement>(null)
  const prevIndexRef = useRef(currentTrackIndex)
  const prevPlaylistRef = useRef(playingPlaylistId)
  const handleEndRef = useRef<() => void>(() => {})
  const lyricCache = useRef<Map<string, LyricLine[]>>(new Map())
  const lyricAbortRef = useRef<AbortController | null>(null)
  const initialRestoreDone = useRef(false)

  // 歌词同步：用 useMemo 直接计算，避免 state 更新导致 re-render
  const activeLyricIndex = useMemo(() => {
    if (lyricLines.length === 0) return -1
    let idx = lyricLines.findIndex(l => l.time > currentTime) - 1
    if (idx === -2) idx = lyricLines.length - 1
    return Math.max(0, idx)
  }, [currentTime, lyricLines])

  const currentLyric = useMemo(() => {
    if (activeLyricIndex >= 0 && lyricLines[activeLyricIndex]) {
      return lyricLines[activeLyricIndex]
    }
    return null
  }, [activeLyricIndex, lyricLines])

  // 当前显示歌单（浏览用）
  const activePlaylist = playlists.find(p => p.id === activePlaylistId)
  const tracks = activePlaylist?.tracks || []
  // 当前播放歌单（播放用）
  const playingPlaylist = playlists.find(p => p.id === playingPlaylistId)
  const playingTracks = playingPlaylist?.tracks || []
  const currentTrack = playingTracks[currentTrackIndex] || null

  // ========== 歌单加载 ==========

  useEffect(() => {
    let cancelled = false
    const loadAll = async () => {
      setLoading(true)
      const results = await loadAllPlaylists(MUSIC_PLAYLISTS)
      if (!cancelled) setPlaylists(results)
      setLoading(false)
    }
    loadAll()
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ========== 歌词加载 ==========

  const loadLyrics = async (track: Track) => {
    if (!track) {
      setLyricLines([])
      return
    }
    // 缓存命中
    if (lyricCache.current.has(track.id)) {
      const lines = lyricCache.current.get(track.id)!
      setLyricLines(lines)
      return
    }
    if (!track.lrcUrl) {
      setLyricLines([])
      return
    }
    // 取消上一次请求
    if (lyricAbortRef.current) {
      lyricAbortRef.current.abort()
    }
    const controller = new AbortController()
    lyricAbortRef.current = controller
    try {
      const res = await fetch(track.lrcUrl, { signal: controller.signal })
      const data = await res.json()
      const lrcText = data?.lrc?.lyric || ''
      if (!lrcText) {
        setLyricLines([])
        return
      }
      const lines = parseLrc(lrcText)

      // 解析翻译歌词并合并
      const tlyricText = data?.tlyric?.lyric || ''
      if (tlyricText) {
        const tlMap = new Map<number, string>()
        for (const l of parseLrc(tlyricText)) tlMap.set(Math.round(l.time * 100), l.text)
        for (const line of lines) {
          const tl = tlMap.get(Math.round(line.time * 100))
          if (tl) line.translation = tl
        }
      }

      // 解析罗马歌词并合并
      const romalrcText = data?.romalrc?.lyric || ''
      if (romalrcText) {
        const rmMap = new Map<number, string>()
        for (const l of parseLrc(romalrcText)) rmMap.set(Math.round(l.time * 100), l.text)
        for (const line of lines) {
          const rm = rmMap.get(Math.round(line.time * 100))
          if (rm) line.romaji = rm
        }
      }

      lyricCache.current.set(track.id, lines)
      setLyricLines(lines)
    } catch (err) {
      // 取消请求不算错误
      if (err instanceof DOMException && err.name === 'AbortError') return
      setLyricLines([])
    }
  }

  // ========== 音频初始化 ==========

  useEffect(() => {
    const audio = getAudio()
    audioRef.current = audio
    setCurrentTime(audio.currentTime || 0)
    if (audio.duration && !isNaN(audio.duration)) setDuration(audio.duration)
    if (!audio.paused) setIsPlaying(true)
  }, [])

  // ========== 初始化恢复（只执行一次）==========

  useEffect(() => {
    if (initialRestoreDone.current) return
    if (playingTracks.length === 0) return
    initialRestoreDone.current = true

    const savedIndex = loadLocal(LS_KEYS.INDEX, -1)
    const savedPlaying = loadLocal<string>(LS_KEYS.PLAYING, 'false')
    const savedTime = loadLocal<number>(LS_KEYS.TIME, 0)
    const audio = audioRef.current
    if (!audio) return

    const idx = savedIndex >= 0 && savedIndex < playingTracks.length ? savedIndex : 0
    setCurrentTrackIndex(idx)
    prevIndexRef.current = idx

    if (!audio.src || audio.readyState === 0) {
      audio.src = playingTracks[idx].url
      audio.load()
      const onMeta = () => {
        audio.removeEventListener('loadedmetadata', onMeta)
        setDuration(audio.duration)
        if (savedTime > 0 && savedTime < audio.duration) {
          audio.currentTime = savedTime
          setCurrentTime(savedTime)
        }
        if (savedPlaying === 'true') {
          audio.play().catch(() => setIsPlaying(false))
          setIsPlaying(true)
        }
      }
      audio.addEventListener('loadedmetadata', onMeta, { once: true })
    }
    loadLyrics(playingTracks[idx])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playingTracks.length])

  // ========== 切歌时加载歌词 ==========

  useEffect(() => {
    if (currentTrackIndex < 0 || !playingTracks[currentTrackIndex]) return
    loadLyrics(playingTracks[currentTrackIndex])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTrackIndex])

  // ========== 音频事件 ==========

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    let saveTimer: ReturnType<typeof setTimeout> | null = null
    let lastSave = 0

    const onTime = () => {
      setCurrentTime(audio.currentTime)
      const now = Date.now()
      if (now - lastSave > 1000) {
        if (saveTimer) clearTimeout(saveTimer)
        saveTimer = setTimeout(() => {
          saveLocal(LS_KEYS.TIME, audio.currentTime)
          lastSave = Date.now()
        }, 100)
      }
    }
    const onMeta = () => setDuration(audio.duration)
    const onEnd = () => handleEndRef.current()
    audio.addEventListener('timeupdate', onTime)
    audio.addEventListener('loadedmetadata', onMeta)
    audio.addEventListener('ended', onEnd)
    const onError = () => console.warn('[MusicPlayer] Audio error')
    audio.addEventListener('error', onError)
    return () => {
      audio.removeEventListener('timeupdate', onTime)
      audio.removeEventListener('loadedmetadata', onMeta)
      audio.removeEventListener('ended', onEnd)
      audio.removeEventListener('error', onError)
      if (saveTimer) clearTimeout(saveTimer)
      if (audio.currentTime > 0) saveLocal(LS_KEYS.TIME, audio.currentTime)
    }
  }, [])

  useEffect(() => {
    const a = audioRef.current
    if (a) a.volume = volume
  }, [volume])

  // ========== 播放控制 ==========

  useEffect(() => {
    const audio = audioRef.current
    if (!audio || currentTrackIndex < 0 || !playingTracks[currentTrackIndex]) return

    if (prevIndexRef.current !== currentTrackIndex || prevPlaylistRef.current !== playingPlaylistId) {
      prevIndexRef.current = currentTrackIndex
      prevPlaylistRef.current = playingPlaylistId
      audio.src = playingTracks[currentTrackIndex].url
      audio.load()
    }
    if (isPlaying) {
      if (audio.readyState >= 2) {
        audio.play().catch(() => setIsPlaying(false))
      } else {
        const fn = () => {
          audio.play().catch(() => setIsPlaying(false))
          audio.removeEventListener('canplay', fn)
        }
        audio.addEventListener('canplay', fn, { once: true })
      }
    } else {
      audio.pause()
    }
  }, [currentTrackIndex, playingTracks, playingPlaylistId, isPlaying])

  // ========== 自动保存 ==========

  useEffect(() => { saveLocal(LS_KEYS.INDEX, currentTrackIndex) }, [currentTrackIndex])
  useEffect(() => { saveLocal(LS_KEYS.VOLUME, volume) }, [volume])
  useEffect(() => { saveLocal(LS_KEYS.MODE, playMode) }, [playMode])
  useEffect(() => { saveLocal(LS_KEYS.PLAYLIST, playingPlaylistId) }, [playingPlaylistId])

  // ========== 控制方法 ==========

  const switchPlaylist = (id: string) => {
    if (id === activePlaylistId) return
    setActivePlaylistId(id)
  }

  const togglePlay = () => {
    const a = audioRef.current
    if (!a || currentTrackIndex < 0) return
    if (isPlaying) {
      a.pause()
      setIsPlaying(false)
    } else {
      const onReady = () => { a.removeEventListener('canplay', onReady); a.play().catch(() => setIsPlaying(false)) }
      if (a.readyState >= 2) a.play().catch(() => setIsPlaying(false))
      else a.addEventListener('canplay', onReady, { once: true })
      setIsPlaying(true)
    }
  }

  const stop = () => {
    const a = audioRef.current
    if (!a) return
    a.pause()
    a.currentTime = 0
    setIsPlaying(false)
  }

  const handleTrackEnd = () => {
    if (playMode === 'loopOne') {
      const a = audioRef.current
      if (a) { a.currentTime = 0; a.play().catch(() => setIsPlaying(false)) }
      return
    }
    if (playingTracks.length === 0) return
    const next = getNextIndex(currentTrackIndex, playingTracks.length, playMode)
    if (next === null) { setIsPlaying(false); return }
    setCurrentTrackIndex(next)
  }
  handleEndRef.current = handleTrackEnd

  const nextTrack = () => {
    if (playingTracks.length === 0) return
    setCurrentTrackIndex(getNextIndex(currentTrackIndex, playingTracks.length, playMode) ?? 0)
    setIsPlaying(true)
  }

  const prevTrack = () => {
    if (playingTracks.length === 0) return
    setCurrentTrackIndex(getPrevIndex(currentTrackIndex, playingTracks.length, playMode))
    setIsPlaying(true)
  }

  const playTrack = (i: number) => {
    setPlayingPlaylistId(activePlaylistId)
    setCurrentTrackIndex(i)
    setIsPlaying(true)
  }

  const handleProgress = (e: React.ChangeEvent<HTMLInputElement>) => {
    const t = parseFloat(e.target.value)
    if (audioRef.current) audioRef.current.currentTime = t
    setCurrentTime(t)
  }

  const toggleMode = () => {
    const m: PlayMode[] = ['sequence', 'shuffle', 'loopAll', 'loopOne']
    setPlayMode(prev => m[(m.indexOf(prev) + 1) % m.length])
  }

  const formatTime = (t: number) =>
    isNaN(t) ? '0:00' : `${Math.floor(t / 60)}:${Math.floor(t % 60).toString().padStart(2, '0')}`

  const reloadMusic = async () => {
    setLoading(true)
    try {
      const results = await loadAllPlaylists(MUSIC_PLAYLISTS)
      setPlaylists(results)
      lyricCache.current = new Map()
    } catch (err) { console.warn('[MusicPlayer] reload failed:', err) }
    setLoading(false)
  }

  const saveOnUnmount = useCallback(() => {
    saveLocal(LS_KEYS.INDEX, currentTrackIndex)
    saveLocal(LS_KEYS.PLAYING, isPlaying)
    saveLocal(LS_KEYS.TIME, audioRef.current?.currentTime || 0)
    saveLocal(LS_KEYS.VOLUME, volume)
    saveLocal(LS_KEYS.PLAYLIST, playingPlaylistId)
  }, [currentTrackIndex, isPlaying, volume, playingPlaylistId])

  return {
    playlists,
    activePlaylistId,
    playingPlaylistId,
    tracks,
    currentTrackIndex,
    isPlaying,
    currentTime,
    duration,
    volume,
    setVolume,
    playMode,
    loading,
    coverRefresh, setCoverRefresh,
    currentTrack,
    progressRef,
    lyricLines,
    activeLyricIndex,
    currentLyric,
    switchPlaylist,
    togglePlay,
    stop,
    nextTrack,
    prevTrack,
    playTrack,
    handleProgress,
    toggleMode,
    formatTime,
    reloadMusic,
    saveOnUnmount,
  }
}