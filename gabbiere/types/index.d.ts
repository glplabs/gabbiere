export type Lang = 'it' | 'en'

/** Una riga di Gabbiere: il testo e se l'azione è delicata (inizia con «⚠ Attenzione:»). */
export type Spiegazione = { testo: string; attenzione?: boolean }

export type Versions = {
  /** La versione che gira in questa chat. */
  mine?: string
  /** La versione installata sul computer (può essere più nuova di questa chat). */
  installed?: string
  /** L'ultima versione pubblicata su GitHub. */
  latest?: string
  /** L'aggiornamento automatico: on, off, settings-off (spento nelle impostazioni), missing (non da marketplace). */
  auto?: 'on' | 'off' | 'settings-off' | 'missing'
}

declare module 'claude-code' {
  interface PluginState {
    gabbiere: { lang: Lang; enabled: boolean; versions: Versions; toldStale: string }
  }
}
