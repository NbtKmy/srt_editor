import { useRef, useEffect } from 'react'
import type { SubtitleEntry } from '../types'
import { useLang } from '../contexts/LangContext'

interface VideoPlayerProps {
  videoUrl: string | null
  currentTime: number
  onTimeUpdate: (time: number) => void
  currentSubtitle: SubtitleEntry | null
  videoRef: React.RefObject<HTMLVideoElement | null>
}

const SKIP_STEPS = [
  { label: '« 5s', seconds: -5 },
  { label: '‹ 1s', seconds: -1 },
  { label: '1s ›', seconds: 1 },
  { label: '5s »', seconds: 5 },
]

export default function VideoPlayer({
  videoUrl,
  currentTime,
  onTimeUpdate,
  currentSubtitle,
  videoRef,
}: VideoPlayerProps) {
  const { t } = useLang()
  const lastSeekTime = useRef<number>(-1)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (Math.abs(video.currentTime - currentTime) > 0.3 && lastSeekTime.current !== currentTime) {
      lastSeekTime.current = currentTime
      video.currentTime = currentTime
    }
  }, [currentTime, videoRef])

  function skip(seconds: number) {
    const video = videoRef.current
    if (!video) return
    video.currentTime = Math.max(0, video.currentTime + seconds)
  }

  if (!videoUrl) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-950 text-gray-500">
        <p className="text-sm">{t.noVideo}</p>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col bg-black min-h-0">
      {/* 動画エリア */}
      <div className="flex-1 relative flex items-center justify-center min-h-0">
        <video
          ref={videoRef}
          src={videoUrl}
          controls
          className="max-w-full max-h-full"
          onTimeUpdate={(e) => onTimeUpdate(e.currentTarget.currentTime)}
        />
        {currentSubtitle && (
          <div className="absolute bottom-12 left-0 right-0 flex justify-center pointer-events-none">
            <span className="bg-black/70 text-white text-base px-3 py-1 rounded whitespace-pre-wrap text-center max-w-[80%]">
              {currentSubtitle.text}
            </span>
          </div>
        )}
      </div>

      {/* スキップボタン */}
      <div className="flex justify-center gap-2 py-2 bg-gray-900 border-t border-gray-700">
        {SKIP_STEPS.map(({ label, seconds }) => (
          <button
            key={seconds}
            onClick={() => skip(seconds)}
            className="px-3 py-1 text-sm font-mono text-gray-300 bg-gray-700 hover:bg-gray-600 rounded transition-colors"
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}
