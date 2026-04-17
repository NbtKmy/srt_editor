export type Lang = 'ja' | 'en'

export interface Translations {
  appTitle: string
  selectVideo: string
  loadSRT: string
  downloadSRT: string
  noVideo: string
  noSubtitles: string
  addSubtitle: (time: string) => string
  downloadEmpty: string
  srtLoadError: string
  empty: string
}

const translations: Record<Lang, Translations> = {
  ja: {
    appTitle: 'SRT Editor',
    selectVideo: '動画を選択',
    loadSRT: 'SRTを読み込む',
    downloadSRT: 'SRTをダウンロード',
    noVideo: '動画を選択してください',
    noSubtitles: 'SRTを読み込むか、下のボタンで字幕を追加してください',
    addSubtitle: (time) => `+ 現在位置に字幕を追加 (${time})`,
    downloadEmpty: 'ダウンロードする字幕がありません。',
    srtLoadError: 'SRTファイルの読み込みに失敗しました。',
    empty: '（空）',
  },
  en: {
    appTitle: 'SRT Editor',
    selectVideo: 'Select Video',
    loadSRT: 'Load SRT',
    downloadSRT: 'Download SRT',
    noVideo: 'Please select a video',
    noSubtitles: 'Load an SRT file or add subtitles below',
    addSubtitle: (time) => `+ Add subtitle at current position (${time})`,
    downloadEmpty: 'No subtitles to download.',
    srtLoadError: 'Failed to load SRT file.',
    empty: '(empty)',
  },
}

export function getT(lang: Lang): Translations {
  return translations[lang]
}
