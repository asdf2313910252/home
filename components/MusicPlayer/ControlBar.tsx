'use client'

import React from 'react'
import { Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Repeat1 } from 'lucide-react'
import type { PlayMode } from '@/hooks/useAudioPlayback'

interface ControlBarProps {
  isPlaying: boolean
  noTracks: boolean
  playMode: PlayMode
  togglePlay: () => void
  nextTrack: () => void
  prevTrack: () => void
  stop: () => void
  toggleMode: () => void
}

export function ControlBar({
  isPlaying,
  noTracks,
  playMode,
  togglePlay,
  nextTrack,
  prevTrack,
  stop,
  toggleMode,
}: ControlBarProps) {
  const isModeActive = playMode !== 'sequence'

  const getModeIcon = () => {
    switch (playMode) {
      case 'shuffle':
        return <Shuffle className="w-4 h-4 sm:w-5 sm:h-5" />
      case 'loopOne':
        return <Repeat1 className="w-4 h-4 sm:w-5 sm:h-5" />
      default:
        return <Repeat className="w-4 h-4 sm:w-5 sm:h-5" />
    }
  }

  const getModeTitle = () => {
    switch (playMode) {
      case 'sequence': return '顺序播放'
      case 'shuffle': return '随机播放'
      case 'loopAll': return '列表循环'
      case 'loopOne': return '单曲循环'
    }
  }

  return (
    <div className="flex items-center justify-center gap-2 sm:gap-3">
      <button
        onClick={toggleMode}
        className={`p-1.5 sm:p-2 rounded-lg transition-colors ${
          isModeActive
            ? 'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400'
            : 'hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
        }`}
        title={getModeTitle()}
      >
        {getModeIcon()}
      </button>
      <button
        onClick={prevTrack}
        disabled={noTracks}
        className="p-1.5 sm:p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 disabled:opacity-50 transition-colors"
        title="上一首"
      >
        <SkipBack className="w-5 h-5 sm:w-6 sm:h-6" />
      </button>
      <button
        onClick={togglePlay}
        disabled={noTracks}
        className="p-2.5 sm:p-3 rounded-full bg-blue-500 hover:bg-blue-600 text-white disabled:opacity-50 transition-colors shadow-lg"
        title={isPlaying ? '暂停' : '播放'}
      >
        {isPlaying
          ? <Pause className="w-5 h-5 sm:w-6 sm:h-6" />
          : <Play className="w-5 h-5 sm:w-6 sm:h-6 ml-0.5" />
        }
      </button>
      <button
        onClick={nextTrack}
        disabled={noTracks}
        className="p-1.5 sm:p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 disabled:opacity-50 transition-colors"
        title="下一首"
      >
        <SkipForward className="w-5 h-5 sm:w-6 sm:h-6" />
      </button>
      <button
        onClick={stop}
        disabled={noTracks}
        className="p-1.5 sm:p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 disabled:opacity-50 transition-colors"
        title="停止"
      >
        <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="currentColor" viewBox="0 0 24 24">
          <rect x="6" y="6" width="12" height="12" rx="2" />
        </svg>
      </button>
    </div>
  )
}
