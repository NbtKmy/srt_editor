import { createContext, useContext, useState } from 'react'
import type { Lang, Translations } from '../i18n'
import { getT } from '../i18n'

interface LangContextValue {
  lang: Lang
  t: Translations
  toggle: () => void
}

const LangContext = createContext<LangContextValue | null>(null)

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>('ja')
  const toggle = () => setLang((l) => (l === 'ja' ? 'en' : 'ja'))
  return (
    <LangContext.Provider value={{ lang, t: getT(lang), toggle }}>
      {children}
    </LangContext.Provider>
  )
}

export function useLang(): LangContextValue {
  const ctx = useContext(LangContext)
  if (!ctx) throw new Error('useLang must be used inside LangProvider')
  return ctx
}
