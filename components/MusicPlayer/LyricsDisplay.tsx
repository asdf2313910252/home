'use client'

import React from 'react'
import type { LyricLine } from '@/lib/types'

interface LyricsDisplayProps {
  loading: boolean
  lyricLines: LyricLine[]
  activeLyricIndex: number
  currentLyric: LyricLine | null
  hasTrack: boolean
}

export function LyricsDisplay({
  loading,
  lyricLines,
  activeLyricIndex,
  currentLyric,
  hasTrack,
}: LyricsDisplayProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[48px] sm:min-h-[56px] mb-3 rounded-xl bg-zinc-50/50 dark:bg-zinc-800/50 px-3 py-2 gap-1">
      {loading ? (
        <span className="text-sm text-zinc-400 animate-pulse">加载中...</span>
      ) : lyricLines.length > 0 && activeLyricIndex >= 0 && currentLyric ? (
        <>
          {/* 原文歌词 */}
          <p className="text-sm sm:text-base font-medium text-center text-indigo-600 dark:text-indigo-400 leading-relaxed">
            {currentLyric.text}
          </p>
          {/* 翻译歌词 */}
          {currentLyric.translation && (
            <p className="text-xs sm:text-sm text-center text-zinc-500 dark:text-zinc-400 leading-relaxed">
              {currentLyric.translation}
            </p>
          )}
          {/* 罗马歌词 */}
          {currentLyric.romaji && (
            <p className="text-xs text-center text-zinc-400 dark:text-zinc-500 italic leading-relaxed">
              {currentLyric.romaji}
            </p>
          )}
        </>
      ) : currentLyric ? (
        <p className="text-sm text-center text-zinc-500 dark:text-zinc-400 leading-relaxed">
          {currentLyric.text}
        </p>
      ) : hasTrack ? (
        <p className="text-sm text-zinc-400 text-center">♪ 纯音乐，请欣赏 ♪</p>
      ) : (
        <p className="text-sm text-zinc-400 text-center">选择一首歌曲开始聆听</p>
      )}
    </div>
  )
}
