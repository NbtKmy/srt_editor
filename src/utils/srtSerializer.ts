import type { SubtitleEntry } from '../types'

/** 秒単位のfloatを "HH:MM:SS,mmm" 形式に変換 */
function secondsToTimestamp(sec: number): string {
  const totalMs = Math.round(sec * 1000)
  const ms = totalMs % 1000
  const totalSec = Math.floor(totalMs / 1000)
  const s = totalSec % 60
  const totalMin = Math.floor(totalSec / 60)
  const m = totalMin % 60
  const h = Math.floor(totalMin / 60)

  return [
    String(h).padStart(2, '0'),
    String(m).padStart(2, '0'),
    String(s).padStart(2, '0'),
  ].join(':') + ',' + String(ms).padStart(3, '0')
}

/** SubtitleEntry[]をSRT文字列にシリアライズ */
export function serializeSRT(entries: SubtitleEntry[]): string {
  return entries
    .map((entry, index) => {
      const id = index + 1
      const start = secondsToTimestamp(entry.start)
      const end = secondsToTimestamp(entry.end)
      return `${id}\n${start} --> ${end}\n${entry.text}`
    })
    .join('\n\n') + '\n'
}
