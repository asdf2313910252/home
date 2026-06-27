'use client'

import React, { useRef, useCallback, useEffect } from 'react'

interface ProgressBarProps {
  currentTime: number
  duration: number
  noTracks: boolean
  formatTime: (t: number) => string
  handleProgress: (e: React.ChangeEvent<HTMLInputElement>) => void
}

type PointerEvent = React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>

function getClientX(e: PointerEvent): number {
  if ('touches' in e) return e.touches[0]?.clientX ?? 0
  return e.clientX
}

export function ProgressBar({
  currentTime,
  duration,
  noTracks,
  formatTime,
  handleProgress,
}: ProgressBarProps) {
  const progressBarRef = useRef<HTMLDivElement>(null)
  const isDragging = useRef(false)

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0

  const seekTo = useCallback((e: PointerEvent) => {
    if (noTracks || !progressBarRef.current || duration <= 0 || isNaN(duration)) return
    const rect = progressBarRef.current.getBoundingClientRect()
    const clientX = getClientX(e)
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width))
    const percent = x / rect.width
    const targetTime = percent * duration
    if (isNaN(targetTime) || !isFinite(targetTime)) return
    const fakeEvent = { target: { value: targetTime } } as unknown as React.ChangeEvent<HTMLInputElement>
    handleProgress(fakeEvent)
  }, [noTracks, duration, handleProgress])

  const handleProgressDrag = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging.current || noTracks || !progressBarRef.current || duration <= 0 || isNaN(duration)) return
    const rect = progressBarRef.current.getBoundingClientRect()
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width))
    const percent = x / rect.width
    const targetTime = percent * duration
    if (isNaN(targetTime) || !isFinite(targetTime)) return
    const fakeEvent = { target: { value: targetTime } } as unknown as React.ChangeEvent<HTMLInputElement>
    handleProgress(fakeEvent)
  }, [noTracks, duration, handleProgress])

  const handleProgressStart = useCallback((e: PointerEvent) => {
    isDragging.current = true
    seekTo(e)
  }, [seekTo])

  const handleProgressEnd = useCallback(() => {
    isDragging.current = false
  }, [])

  useEffect(() => {
    const handleMouseUp = () => { isDragging.current = false }
    window.addEventListener('mouseup', handleMouseUp)
    window.addEventListener('touchend', handleMouseUp)
    return () => {
      window.removeEventListener('mouseup', handleMouseUp)
      window.removeEventListener('touchend', handleMouseUp)
    }
  }, [])

  return (
    <div className="flex items-center gap-2 w-full mb-3">
      <span className="text-xs text-zinc-500 w-8 text-right tabular-nums">
        {formatTime(currentTime)}
      </span>
      <div
        ref={progressBarRef}
        className="relative flex-1 h-6 flex items-center cursor-pointer group"
        onMouseDown={handleProgressStart}
        onMouseMove={handleProgressDrag}
        onMouseUp={handleProgressEnd}
        onTouchStart={handleProgressStart}
        onTouchMove={(e) => {
          const touch = e.touches[0]
          if (isDragging.current && progressBarRef.current && duration > 0 && !isNaN(duration)) {
            const rect = progressBarRef.current.getBoundingClientRect()
            const x = Math.max(0, Math.min(touch.clientX - rect.left, rect.width))
            const percent = x / rect.width
            const targetTime = percent * duration
            if (isNaN(targetTime) || !isFinite(targetTime)) return
            const fakeEvent = { target: { value: targetTime } } as unknown as React.ChangeEvent<HTMLInputElement>
            handleProgress(fakeEvent)
          }
        }}
        onTouchEnd={handleProgressEnd}
      >
        {/* 背景轨道 */}
        <div className="absolute inset-x-0 h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-700" />

        {/* 已播放部分 - 带拖尾渐变 */}
        <div
          className="absolute left-0 h-1.5 rounded-full transition-none"
          style={{
            width: `${progress}%`,
            background: 'linear-gradient(90deg, #6366f1 0%, #818cf8 60%, #a5b4fc 85%, #c7d2fe 100%)',
            boxShadow: '0 0 8px rgba(99, 102, 241, 0.5), 0 0 16px rgba(99, 102, 241, 0.3)',
          }}
        />

        {/* 拖尾光晕 - 跟随滑块 */}
        <div
          className="absolute h-3 w-12 rounded-full opacity-60 blur-sm pointer-events-none transition-none"
          style={{
            left: `calc(${progress}% - 24px)`,
            background: 'linear-gradient(90deg, transparent, rgba(99, 102, 241, 0.6), transparent)',
          }}
        />

        {/* 滑块圆点 */}
        <div
          className="absolute w-3 h-3 rounded-full bg-indigo-500 shadow-lg border-2 border-white dark:border-zinc-900 transform -translate-x-1/2 transition-transform group-hover:scale-125 pointer-events-none"
          style={{ left: `${progress}%` }}
        />
      </div>
      <span className="text-xs text-zinc-500 w-8 tabular-nums">
        {formatTime(duration)}
      </span>
    </div>
  )
}
