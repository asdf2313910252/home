'use client'

import React from 'react'
import type { Track } from '@/lib/types'

interface PlaylistPanelProps {
  playlists: Array<{ id: string; name: string; tracks: Track[] }>
  activePlaylistId: string
  playingPlaylistId: string
  tracks: Track[]
  currentTrackIndex: number
  isPlaying: boolean
  loading: boolean
  switchPlaylist: (id: string) => void
  playTrack: (index: number) => void
  reloadMusic: () => void
}

export function PlaylistPanel({
  playlists,
  activePlaylistId,
  playingPlaylistId,
  tracks,
  currentTrackIndex,
  isPlaying,
  loading,
  switchPlaylist,
  playTrack,
  reloadMusic,
}: PlaylistPanelProps) {
  const isNowPlayingPlaylist = activePlaylistId === playingPlaylistId

  return (
    <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-lg rounded-2xl shadow-lg border border-zinc-200 dark:border-zinc-800 overflow-hidden">
      {/* 歌单 Tab */}
      <div
        className="flex gap-1.5 p-3 overflow-x-auto scrollbar-none border-b border-zinc-100 dark:border-zinc-800"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {playlists.map(pl => (
          <button
            key={pl.id}
            data-active={pl.id === activePlaylistId}
            onClick={() => switchPlaylist(pl.id)}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
              pl.id === activePlaylistId
                ? 'bg-blue-500 text-white shadow-sm'
                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
            }`}
          >
            {pl.name}
            <span className="ml-1 text-[10px] opacity-60">({pl.tracks.length})</span>
          </button>
        ))}
        <button
          onClick={reloadMusic}
          disabled={loading}
          className="shrink-0 px-3 py-1.5 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50 disabled:opacity-50 whitespace-nowrap"
        >
          {loading ? '刷新中...' : '+ 刷新'}
        </button>
      </div>

      {/* 播放列表 */}
      {tracks.length > 0 && (
        <div className="p-3">
          <div className="max-h-52 overflow-y-auto space-y-1 custom-scrollbar">
            {tracks.map((track, index) => {
              const isCurrentTrack = isNowPlayingPlaylist && index === currentTrackIndex
              return (
                <div
                  key={track.id}
                  onClick={() => playTrack(index)}
                  className={`group flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors ${
                    isCurrentTrack
                      ? 'bg-blue-50 dark:bg-blue-900/30'
                      : 'hover:bg-zinc-50 dark:hover:bg-zinc-800'
                  }`}
                >
                  <span className="text-xs text-zinc-400 w-5 text-center shrink-0">
                    {isCurrentTrack && isPlaying ? (
                      <span className="flex items-center justify-center gap-0.5">
                        <span className="w-0.5 h-3 bg-blue-500 rounded-full animate-pulse" />
                        <span className="w-0.5 h-4 bg-blue-500 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
                        <span className="w-0.5 h-2 bg-blue-500 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
                      </span>
                    ) : (
                      index + 1
                    )}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm truncate ${
                      isCurrentTrack
                        ? 'text-blue-600 dark:text-blue-400 font-medium'
                        : 'text-zinc-700 dark:text-zinc-300'
                    }`}>
                      {track.name}
                      {track.source === 'netease' && (
                        <span className="ml-1.5 text-[10px] px-1.5 py-0.5 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 rounded">云</span>
                      )}
                    </p>
                    {track.author && (
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">{track.author}</p>
                    )}
                  </div>
                  {isCurrentTrack && (
                    <span className="text-[10px] text-blue-500 font-medium shrink-0">正在播放</span>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
      {tracks.length === 0 && !loading && (
        <div className="p-6 text-center text-sm text-zinc-400">
          该歌单暂无歌曲
        </div>
      )}
      {loading && tracks.length === 0 && (
        <div className="p-6 text-center text-sm text-zinc-400 animate-pulse">
          加载中...
        </div>
      )}
    </div>
  )
}
