import { useState, useRef, useCallback } from 'react'
import type { SubtitleEntry } from './types'
import { LangProvider } from './contexts/LangContext'
import Header from './components/Header'
import VideoPlayer from './components/VideoPlayer'
import SubtitleList from './components/SubtitleList'

export default function App() {
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [subtitles, setSubtitles] = useState<SubtitleEntry[]>([])
  const [currentTime, setCurrentTime] = useState(0)
  const [seekTime, setSeekTime] = useState(0)
  const videoRef = useRef<HTMLVideoElement | null>(null)

  // 現在時刻に対応するアクティブな字幕ID
  const activeEntry = subtitles.find(
    (e) => currentTime >= e.start && currentTime < e.end
  ) ?? null

  const handleSeek = useCallback((time: number) => {
    setSeekTime(time)
    if (videoRef.current) {
      videoRef.current.currentTime = time
    }
  }, [])

  function handleSubtitleChange(updated: SubtitleEntry) {
    setSubtitles((prev) => prev.map((e) => (e.id === updated.id ? updated : e)))
  }

  function handleSubtitleDelete(id: number) {
    setSubtitles((prev) => {
      const filtered = prev.filter((e) => e.id !== id)
      // id を振り直す
      return filtered.map((e, i) => ({ ...e, id: i + 1 }))
    })
  }

  function handleAddSubtitle() {
    const start = currentTime
    const end = start + 2  // デフォルト2秒
    const newId = subtitles.length > 0 ? Math.max(...subtitles.map((e) => e.id)) + 1 : 1

    const newEntry: SubtitleEntry = { id: newId, start, end, text: '' }

    setSubtitles((prev) => {
      const next = [...prev, newEntry]
      // start順にソートしてidを振り直す
      next.sort((a, b) => a.start - b.start)
      return next.map((e, i) => ({ ...e, id: i + 1 }))
    })
  }

  function handleVideoLoad(url: string) {
    if (videoUrl) URL.revokeObjectURL(videoUrl)
    setVideoUrl(url)
    setCurrentTime(0)
    setSeekTime(0)
  }

  return (
    <LangProvider>
      <div className="flex flex-col h-screen bg-gray-900 text-white">
        <Header
          subtitles={subtitles}
          onVideoLoad={handleVideoLoad}
          onSubtitlesLoad={setSubtitles}
        />

        <div className="flex flex-1 min-h-0">
          {/* 左: 動画プレイヤー */}
          <div className="flex flex-col" style={{ flex: '0 0 60%' }}>
            <VideoPlayer
              videoUrl={videoUrl}
              currentTime={seekTime}
              onTimeUpdate={setCurrentTime}
              currentSubtitle={activeEntry}
              videoRef={videoRef}
            />
          </div>

          {/* 右: 字幕リスト */}
          <div className="flex-1 border-l border-gray-700 overflow-hidden">
            <SubtitleList
              subtitles={subtitles}
              currentTime={currentTime}
              activeId={activeEntry?.id ?? null}
              onSeek={handleSeek}
              onChange={handleSubtitleChange}
              onDelete={handleSubtitleDelete}
              onAdd={handleAddSubtitle}
            />
          </div>
        </div>
      </div>
    </LangProvider>
  )
}
