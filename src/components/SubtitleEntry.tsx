import { useState, useRef, useEffect } from 'react'
import type { SubtitleEntry } from '../types'
import { useLang } from '../contexts/LangContext'

interface SubtitleEntryProps {
  entry: SubtitleEntry
  isActive: boolean
  onSeek: (time: number) => void
  onChange: (updated: SubtitleEntry) => void
  onDelete: (id: number) => void
}

/** 秒 → "HH:MM:SS,mmm" */
function formatTime(sec: number): string {
  const totalMs = Math.round(sec * 1000)
  const ms = totalMs % 1000
  const totalSec = Math.floor(totalMs / 1000)
  const s = totalSec % 60
  const m = Math.floor(totalSec / 60) % 60
  const h = Math.floor(totalSec / 3600)
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms).padStart(3, '0')}`
}

/** "HH:MM:SS,mmm" → 秒 (無効な場合はnull) */
function parseTime(value: string): number | null {
  const match = value.match(/^(\d{1,2}):(\d{2}):(\d{2})[,.](\d{3})$/)
  if (!match) return null
  const [, h, m, s, ms] = match
  return parseInt(h) * 3600 + parseInt(m) * 60 + parseInt(s) + parseInt(ms) / 1000
}

export default function SubtitleEntryComponent({
  entry,
  isActive,
  onSeek,
  onChange,
  onDelete,
}: SubtitleEntryProps) {
  const { t } = useLang()
  const [editingText, setEditingText] = useState(false)
  const [textValue, setTextValue] = useState(entry.text)
  const [editingStart, setEditingStart] = useState(false)
  const [startValue, setStartValue] = useState(formatTime(entry.start))
  const [editingEnd, setEditingEnd] = useState(false)
  const [endValue, setEndValue] = useState(formatTime(entry.end))
  const textRef = useRef<HTMLTextAreaElement>(null)

  // entryが外から変わったとき（新規追加時など）に同期
  useEffect(() => {
    if (!editingText) setTextValue(entry.text)
  }, [entry.text, editingText])
  useEffect(() => {
    if (!editingStart) setStartValue(formatTime(entry.start))
  }, [entry.start, editingStart])
  useEffect(() => {
    if (!editingEnd) setEndValue(formatTime(entry.end))
  }, [entry.end, editingEnd])

  function commitText() {
    setEditingText(false)
    onChange({ ...entry, text: textValue })
  }

  function commitStart() {
    setEditingStart(false)
    const parsed = parseTime(startValue)
    if (parsed !== null) {
      onChange({ ...entry, start: parsed })
    } else {
      setStartValue(formatTime(entry.start))
    }
  }

  function commitEnd() {
    setEditingEnd(false)
    const parsed = parseTime(endValue)
    if (parsed !== null) {
      onChange({ ...entry, end: parsed })
    } else {
      setEndValue(formatTime(entry.end))
    }
  }

  return (
    <div
      className={`group flex gap-2 px-3 py-2 border-b border-gray-700 transition-colors ${
        isActive ? 'bg-blue-900/40' : 'hover:bg-gray-800'
      }`}
    >
      {/* シーケンス番号 */}
      <span className="text-gray-500 text-xs w-6 pt-0.5 shrink-0 select-none">{entry.id}</span>

      <div className="flex-1 min-w-0">
        {/* タイムスタンプ行 */}
        <div className="flex items-center gap-1 mb-1 text-xs font-mono">
          {editingStart ? (
            <input
              autoFocus
              value={startValue}
              onChange={(e) => setStartValue(e.target.value)}
              onBlur={commitStart}
              onKeyDown={(e) => e.key === 'Enter' && commitStart()}
              className="bg-gray-700 text-yellow-300 px-1 rounded w-32 outline-none"
            />
          ) : (
            <button
              onClick={() => {
                onSeek(entry.start)
                setEditingStart(true)
              }}
              className="text-yellow-400 hover:text-yellow-200 hover:underline"
            >
              {formatTime(entry.start)}
            </button>
          )}
          <span className="text-gray-500">→</span>
          {editingEnd ? (
            <input
              autoFocus
              value={endValue}
              onChange={(e) => setEndValue(e.target.value)}
              onBlur={commitEnd}
              onKeyDown={(e) => e.key === 'Enter' && commitEnd()}
              className="bg-gray-700 text-yellow-300 px-1 rounded w-32 outline-none"
            />
          ) : (
            <button
              onClick={() => setEditingEnd(true)}
              className="text-yellow-400 hover:text-yellow-200 hover:underline"
            >
              {formatTime(entry.end)}
            </button>
          )}
        </div>

        {/* テキスト */}
        {editingText ? (
          <textarea
            ref={textRef}
            autoFocus
            value={textValue}
            onChange={(e) => setTextValue(e.target.value)}
            onBlur={commitText}
            onKeyDown={(e) => {
              if (e.key === 'Escape') commitText()
            }}
            rows={2}
            className="w-full bg-gray-700 text-white text-sm px-2 py-1 rounded outline-none resize-none"
          />
        ) : (
          <p
            onClick={() => setEditingText(true)}
            className="text-white text-sm cursor-text whitespace-pre-wrap hover:bg-gray-700/50 rounded px-1 -mx-1 min-h-[1.5rem]"
          >
            {entry.text || <span className="text-gray-500 italic">{t.empty}</span>}
          </p>
        )}
      </div>

      {/* 削除ボタン */}
      <button
        onClick={() => onDelete(entry.id)}
        className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-400 text-xs px-1 shrink-0 transition-opacity self-start mt-0.5"
        title="削除"
      >
        ✕
      </button>
    </div>
  )
}
