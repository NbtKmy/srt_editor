import { useEffect, useRef } from 'react'
import type { SubtitleEntry } from '../types'
import SubtitleEntryComponent from './SubtitleEntry'
import { useLang } from '../contexts/LangContext'

interface SubtitleListProps {
  subtitles: SubtitleEntry[]
  currentTime: number
  activeId: number | null
  onSeek: (time: number) => void
  onChange: (updated: SubtitleEntry) => void
  onDelete: (id: number) => void
  onAdd: () => void
}

export default function SubtitleList({
  subtitles,
  currentTime,
  activeId,
  onSeek,
  onChange,
  onDelete,
  onAdd,
}: SubtitleListProps) {
  const { t } = useLang()
  const containerRef = useRef<HTMLDivElement>(null)
  const activeRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (activeRef.current && containerRef.current) {
      const container = containerRef.current
      const el = activeRef.current
      const elTop = el.offsetTop
      const elBottom = elTop + el.offsetHeight
      const scrollTop = container.scrollTop
      const scrollBottom = scrollTop + container.clientHeight

      if (elTop < scrollTop || elBottom > scrollBottom) {
        container.scrollTo({ top: elTop - container.clientHeight / 2, behavior: 'smooth' })
      }
    }
  }, [activeId])

  return (
    <div className="flex flex-col h-full">
      <div ref={containerRef} className="flex-1 overflow-y-auto">
        {subtitles.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-8">
            {t.noSubtitles}
          </p>
        ) : (
          subtitles.map((entry) => (
            <div key={entry.id} ref={entry.id === activeId ? activeRef : null}>
              <SubtitleEntryComponent
                entry={entry}
                isActive={entry.id === activeId}
                onSeek={onSeek}
                onChange={onChange}
                onDelete={onDelete}
              />
            </div>
          ))
        )}
      </div>

      <div className="p-3 border-t border-gray-700">
        <button
          onClick={onAdd}
          className="w-full py-2 text-sm text-gray-400 border border-dashed border-gray-600 rounded hover:border-blue-500 hover:text-blue-400 transition-colors"
        >
          {t.addSubtitle(formatDisplayTime(currentTime))}
        </button>
      </div>
    </div>
  )
}

function formatDisplayTime(sec: number): string {
  const s = Math.floor(sec) % 60
  const m = Math.floor(sec / 60) % 60
  const h = Math.floor(sec / 3600)
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}
