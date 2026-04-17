import type { SubtitleEntry } from '../types'

/** "HH:MM:SS,mmm" を秒単位のfloatに変換 */
function timestampToSeconds(ts: string): number {
  const match = ts.match(/^(\d{2}):(\d{2}):(\d{2})[,.](\d{3})$/)
  if (!match) throw new Error(`Invalid timestamp: ${ts}`)
  const [, h, m, s, ms] = match
  return parseInt(h) * 3600 + parseInt(m) * 60 + parseInt(s) + parseInt(ms) / 1000
}

/** SRT文字列をSubtitleEntry[]にパース */
export function parseSRT(content: string): SubtitleEntry[] {
  const entries: SubtitleEntry[] = []

  // 改行コードを統一し、ブロックに分割
  const blocks = content.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim().split(/\n\n+/)

  for (const block of blocks) {
    const lines = block.trim().split('\n')
    if (lines.length < 2) continue

    // 1行目: シーケンス番号
    const id = parseInt(lines[0].trim())
    if (isNaN(id)) continue

    // 2行目: タイムスタンプ
    const timeMatch = lines[1].match(/^(\d{2}:\d{2}:\d{2}[,.]\d{3})\s+-->\s+(\d{2}:\d{2}:\d{2}[,.]\d{3})/)
    if (!timeMatch) continue

    const start = timestampToSeconds(timeMatch[1])
    const end = timestampToSeconds(timeMatch[2])

    // 3行目以降: テキスト
    const text = lines.slice(2).join('\n').trim()

    entries.push({ id, start, end, text })
  }

  return entries
}
