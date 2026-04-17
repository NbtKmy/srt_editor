import { useRef } from 'react'
import type { SubtitleEntry } from '../types'
import { parseSRT } from '../utils/srtParser'
import { serializeSRT } from '../utils/srtSerializer'
import { useLang } from '../contexts/LangContext'

interface HeaderProps {
  subtitles: SubtitleEntry[]
  onVideoLoad: (url: string) => void
  onSubtitlesLoad: (entries: SubtitleEntry[]) => void
}

export default function Header({ subtitles, onVideoLoad, onSubtitlesLoad }: HeaderProps) {
  const { lang, t, toggle } = useLang()
  const videoInputRef = useRef<HTMLInputElement>(null)
  const srtInputRef = useRef<HTMLInputElement>(null)

  function handleVideoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    onVideoLoad(url)
    e.target.value = ''
  }

  function handleSRTChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      const text = ev.target?.result as string
      try {
        const entries = parseSRT(text)
        onSubtitlesLoad(entries)
      } catch {
        alert(t.srtLoadError)
      }
    }
    reader.readAsText(file, 'UTF-8')
    e.target.value = ''
  }

  function handleDownload() {
    if (subtitles.length === 0) {
      alert(t.downloadEmpty)
      return
    }
    const content = serializeSRT(subtitles)
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'subtitles.srt'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <header className="flex items-center gap-3 px-4 py-3 bg-gray-900 border-b border-gray-700">
      <span className="text-white font-semibold text-lg mr-4">{t.appTitle}</span>

      <input
        ref={videoInputRef}
        type="file"
        accept="video/mp4,video/webm,video/quicktime"
        className="hidden"
        onChange={handleVideoChange}
      />
      <button
        onClick={() => videoInputRef.current?.click()}
        className="px-3 py-1.5 text-sm bg-blue-600 hover:bg-blue-500 text-white rounded transition-colors"
      >
        {t.selectVideo}
      </button>

      <input
        ref={srtInputRef}
        type="file"
        accept=".srt,text/plain"
        className="hidden"
        onChange={handleSRTChange}
      />
      <button
        onClick={() => srtInputRef.current?.click()}
        className="px-3 py-1.5 text-sm bg-gray-600 hover:bg-gray-500 text-white rounded transition-colors"
      >
        {t.loadSRT}
      </button>

      <div className="flex-1" />

      {/* 言語トグル */}
      <button
        onClick={toggle}
        className="flex items-center gap-0.5 text-sm font-mono border border-gray-600 rounded overflow-hidden"
        title="Switch language / 言語切替"
      >
        <span className={`px-2 py-1 transition-colors ${lang === 'ja' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-gray-200'}`}>
          JA
        </span>
        <span className={`px-2 py-1 transition-colors ${lang === 'en' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-gray-200'}`}>
          EN
        </span>
      </button>

      <button
        onClick={handleDownload}
        className="px-3 py-1.5 text-sm bg-green-600 hover:bg-green-500 text-white rounded transition-colors"
      >
        {t.downloadSRT}
      </button>
    </header>
  )
}
