'use client'

import React, { useEffect } from 'react'
import { Music } from 'lucide-react'
import { useAudioPlayback } from '@/hooks/useAudioPlayback'
import { useMediaSession } from '@/hooks/useMediaSession'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { LyricsDisplay } from './LyricsDisplay'
import { ProgressBar } from './ProgressBar'
import { ControlBar } from './ControlBar'
import { PlaylistPanel } from './PlaylistPanel'

export function MusicPlayer() {
  const {
    playlists, activePlaylistId, playingPlaylistId, tracks,
    currentTrackIndex, isPlaying, currentTime, duration,
    playMode, loading, coverRefresh, setCoverRefresh, currentTrack,
    lyricLines, activeLyricIndex, currentLyric,
    switchPlaylist,
    togglePlay, stop, nextTrack, prevTrack, playTrack,
    handleProgress, toggleMode, formatTime, reloadMusic, saveOnUnmount,
  } = useAudioPlayback()

  useMediaSession({ currentTrack, isPlaying, currentTime, duration, togglePlay, nextTrack, prevTrack })

  useEffect(() => { return () => saveOnUnmount() }, [saveOnUnmount])

  const current = currentTrack
  const noTracks = !currentTrack

  return (
    <ErrorBoundary>
      <div className="w-full mx-auto flex flex-col gap-3">
        {/* ====== 播放器主体 ====== */}
        <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-lg rounded-2xl p-4 sm:p-5 shadow-lg border border-zinc-200 dark:border-zinc-800">
          {/* 封面 + 歌曲信息 */}
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden shrink-0 bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              {current?.cover ? (
                <img
                  key={`${current.cover}-${coverRefresh}`}
                  src={current.cover}
                  alt={current.name}
                  className="w-full h-full object-cover"
                  onError={() => setCoverRefresh(p => p + 1)}
                />
              ) : (
                <Music className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm sm:text-base font-medium truncate">
                {current ? current.name : '未选择歌曲'}
              </h3>
              <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
                {current?.author && <span className="mr-2">{current.author}</span>}
                {current ? formatTime(duration) : '--:--'}
              </p>
            </div>
          </div>

          {/* 歌词区域 */}
          <LyricsDisplay
            loading={loading}
            lyricLines={lyricLines}
            activeLyricIndex={activeLyricIndex}
            currentLyric={currentLyric}
            hasTrack={!!current}
          />

          {/* 进度条 */}
          <ProgressBar
            currentTime={currentTime}
            duration={duration}
            noTracks={noTracks}
            formatTime={formatTime}
            handleProgress={handleProgress}
          />

          {/* 控制按钮 */}
          <ControlBar
            isPlaying={isPlaying}
            noTracks={noTracks}
            playMode={playMode}
            togglePlay={togglePlay}
            nextTrack={nextTrack}
            prevTrack={prevTrack}
            stop={stop}
            toggleMode={toggleMode}
          />
        </div>

        {/* ====== 歌单面板 ====== */}
        <PlaylistPanel
          playlists={playlists}
          activePlaylistId={activePlaylistId}
          playingPlaylistId={playingPlaylistId}
          tracks={tracks}
          currentTrackIndex={currentTrackIndex}
          isPlaying={isPlaying}
          loading={loading}
          switchPlaylist={switchPlaylist}
          playTrack={playTrack}
          reloadMusic={reloadMusic}
        />

        <style>{`
          .scrollbar-none::-webkit-scrollbar { display: none; }
          .custom-scrollbar::-webkit-scrollbar { width: 4px; }
          .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
          .custom-scrollbar::-webkit-scrollbar-thumb { background: #d4d4d8; border-radius: 4px; }
          .dark .custom-scrollbar::-webkit-scrollbar-thumb { background: #52525b; }
        `}</style>
      </div>
    </ErrorBoundary>
  )
}
