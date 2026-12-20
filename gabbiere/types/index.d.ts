export type Lang = 'it' | 'en'

/** Una riga di Gabbiere: il testo e se l'azione è delicata (inizia con «⚠ Attenzione:»). */
export type Spiegazione = { testo: string; attenzione?: boolean }

export type Versions = {
  /** La versione che gira in questa chat. */
  mine?: string
  /** La versione installata sul computer (può essere più nuova di questa chat). */
  installed?: string
  /** L'ultima versione pubblicata su GitHub (solo se installato da GitHub). */
  latest?: string
  /** Da dove viene: github = dal marketplace glplabs/gabbiere; other = libreria di Claude, altro marketplace o cartella di prova. */
  source?: 'github' | 'other'
  /** Solo per chi l'ha installato da GitHub: on, off, settings-off (spento nelle impostazioni). */
  auto?: 'on' | 'off' | 'settings-off'
}

declare module 'claude-code' {
  interface PluginState {
    gabbiere: { lang: Lang; enabled: boolean; versions: Versions; toldStale: string }
  }
}
