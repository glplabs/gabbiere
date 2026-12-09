// Gabbiere · cosa fa l'AI, in parole semplici, sotto ogni azione.
// Sotto ogni azione dell'AI una riga che la spiega; le azioni delicate iniziano con
// «⚠ Attenzione:». Regole fisse (spiega.ts): non chiama l'AI e non consuma i limiti.
// L'unica cosa che va in rete: una volta al giorno legge su GitHub il numero
// dell'ultima versione, senza mandare niente.
import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Lang, Spiegazione, Versions } from '../types'
import { riga, spiega } from './spiega'

const language = atom({ plugin: 'gabbiere', key: 'lang' } as const, 'en')
const enabled = atom({ plugin: 'gabbiere', key: 'enabled' } as const, true)
const versions = atom({ plugin: 'gabbiere', key: 'versions' } as const, {} as Versions)
const toldStale = atom({ plugin: 'gabbiere', key: 'toldStale' } as const, '')

const DAY = 24 * 3_600_000
/** Le righe che un gruppo di azioni chiuso mostra al massimo (le delicate ci sono sempre). */
const MAX_GRUPPO = 6

/** Una frase di Gabbiere: grigia, o nel colore degli avvisi se l'azione è delicata. Va a capo. */
function frase($: EngineInterface, e: Parameters<EngineInterface['ui']['resolve']>[0], s: Spiegazione, lang: Lang) {
  const { Text } = $.ui.resolve(e)
  return s.attenzione ? (
    <Text color="text-warning" wrap="wrap">
      {riga(s, lang)}
    </Text>
  ) : (
    <Text dimColor wrap="wrap">
      {riga(s, lang)}
    </Text>
  )
}

// ---------------------------------------------------------------------------
// Testi

const TEXT = {
  it: {
    cmdDescription: 'Le righe di Gabbiere: accenderle, spegnerle, aggiornamenti',
    cmdHint: '[spegni | accendi | automatico]',
    cmdTitle: 'Gabbiere · cosa fa l’AI, in parole semplici',
    altre: '… e altre {n} azioni',
    on: 'Righe sotto le azioni dell’AI: accese · scrivi /gabbiere spegni per toglierle',
    off: 'Righe sotto le azioni dell’AI: spente · scrivi /gabbiere accendi per rimetterle',
    turnedOn: 'Gabbiere è acceso: sotto le azioni dell’AI torna la riga che le spiega.',
    turnedOff: 'Gabbiere è spento: niente più righe sotto le azioni. Per rimetterle scrivi /gabbiere accendi.',
    welcome: 'Gabbiere è attivo: sotto le azioni dell’AI trovi una riga che spiega cosa fa · un regalo di GLP Labs',
    gift: 'Gabbiere è un regalo di GLP Labs · glplabs.eu',
    stale: (mine: string, inst: string) =>
      `Gabbiere · questa chat usa la ${mine}, è installata la ${inst}: scrivi /reload-plugins`,
    newer: (v: string) => `Gabbiere · è uscita la ${v}: /plugin › Gabbiere › Aggiorna`,
    newerAuto: (v: string) => `Gabbiere · è uscita la ${v}: scrivi /gabbiere automatico e si aggiorna da solo`,
    cmdVersion: (v: string) => `Versione ${v}`,
    cmdAuto: {
      on: 'Aggiornamento automatico: acceso',
      off: 'Aggiornamento automatico: spento · scrivi /gabbiere automatico per accenderlo',
      'settings-off': 'Aggiornamento automatico: spento nelle impostazioni di Claude Code',
      missing: '',
    },
    autoDone:
      'Aggiornamento automatico acceso: da ora Gabbiere si aggiorna da solo. La versione nuova arriva nelle chat che apri dopo; in una chat già aperta basta scrivere /reload-plugins.',
    autoAlready: 'L’aggiornamento automatico di Gabbiere è già acceso.',
    autoSettingsOff:
      'L’aggiornamento automatico è spento nelle impostazioni di Claude Code (extraKnownMarketplaces › gabbiere › autoUpdate): va acceso lì.',
    autoMissing:
      'Questo Gabbiere non è stato installato dal marketplace «gabbiere»: l’aggiornamento automatico non si accende da qui.',
    autoError:
      'Non è stato possibile accendere l’aggiornamento automatico. Si può aggiornare a mano: /plugin › Gabbiere › Aggiorna.',
  },
  en: {
    cmdDescription: 'Gabbiere’s lines: turn them on or off, updates',
    cmdHint: '[off | on | auto]',
    cmdTitle: 'Gabbiere · what the AI is doing, in plain words',
    altre: '… and {n} more actions',
    on: 'Lines under the AI’s actions: on · type /gabbiere off to hide them',
    off: 'Lines under the AI’s actions: off · type /gabbiere on to bring them back',
    turnedOn: 'Gabbiere is on: the line explaining each AI action is back.',
    turnedOff: 'Gabbiere is off: no more lines under the actions. To bring them back, type /gabbiere on.',
    welcome: 'Gabbiere is on: under each AI action there’s a line saying what it does · a gift from GLP Labs',
    gift: 'Gabbiere is a gift from GLP Labs · glplabs.eu',
    stale: (mine: string, inst: string) =>
      `Gabbiere · this chat runs ${mine}, ${inst} is installed: type /reload-plugins`,
    newer: (v: string) => `Gabbiere · ${v} is out: /plugin › Gabbiere › Update`,
    newerAuto: (v: string) => `Gabbiere · ${v} is out: type /gabbiere auto and it updates by itself`,
    cmdVersion: (v: string) => `Version ${v}`,
    cmdAuto: {
      on: 'Automatic updates: on',
      off: 'Automatic updates: off · type /gabbiere auto to turn them on',
      'settings-off': 'Automatic updates: off in the Claude Code settings',
      missing: '',
    },
    autoDone:
      'Automatic updates are on: from now on Gabbiere updates by itself. A new version reaches the chats you open next; in a chat that is already open, type /reload-plugins.',
    autoAlready: 'Automatic updates for Gabbiere are already on.',
    autoSettingsOff:
      'Automatic updates are off in the Claude Code settings (extraKnownMarketplaces › gabbiere › autoUpdate): turn them on there.',
    autoMissing:
      'This Gabbiere was not installed from the “gabbiere” marketplace, so automatic updates can’t be turned on from here.',
    autoError:
      'Automatic updates could not be turned on. You can update by hand: /plugin › Gabbiere › Update.',
  },
} as const

const ARG = {
  off: ['spegni', 'spento', 'spegnere', 'off', 'disattiva', 'stop', 'nascondi', 'hide'],
  on: ['accendi', 'acceso', 'accendere', 'on', 'attiva', 'start', 'mostra', 'show'],
  auto: ['automatico', 'auto', 'autoupdate', 'automatic', 'aggiornamenti', 'updates'],
}

// ---------------------------------------------------------------------------
// Lingua: quella del sistema (it se è in italiano, altrimenti en).
// Mac: le lingue preferite; Windows: la lingua dell'interfaccia; Linux: la variabile LANG.

async function ask($: EngineInterface, argv: string[], pattern: RegExp): Promise<string | undefined> {
  try {
    const r = await $.process.run(argv, { timeoutMs: 4000 })
    if (r.exitCode !== 0) return undefined
    return r.stdout.match(pattern)?.[1]?.toLowerCase()
  } catch {
    return undefined // il comando non c'è su questo sistema
  }
}

async function detectLang($: EngineInterface): Promise<Lang> {
  const forced = (await $.env.get('GABBIERE_LANG'))?.toLowerCase()
  if (forced === 'it' || forced === 'en') return forced
  const code =
    (await ask($, ['/usr/bin/defaults', 'read', '-g', 'AppleLanguages'], /"?([a-zA-Z]{2})[-_"\s,]/)) ??
    (await ask($, ['powershell.exe', '-NoProfile', '-Command', '(Get-UICulture).Name'], /^\s*([a-zA-Z]{2})/)) ??
    ((await $.env.get('LANG')) ?? '').slice(0, 2).toLowerCase()
  return code === 'it' ? 'it' : 'en'
}

// ---------------------------------------------------------------------------
// Aggiornamenti, come Ampolletta 0.1.3: quale versione gira in questa chat, quale è
// installata e quale è l'ultima su GitHub, e se l'aggiornamento automatico è acceso.
// Per i marketplace che non sono di Anthropic è spento in partenza e lo accende solo
// l'utente: «/gabbiere automatico» lo accende come l'interruttore di
// /plugin › Marketplaces, scrivendo autoUpdate nella voce di Gabbiere di
// known_marketplaces.json.

const LATEST_URL = 'https://raw.githubusercontent.com/glplabs/gabbiere/main/gabbiere/.claude-plugin/plugin.json'
const MARKETPLACE = 'gabbiere'
const PLUGIN_ID = `gabbiere@${MARKETPLACE}`
const LOOK_EVERY = 10 * 60_000

/** true se la versione a (come 0.1.1) è più nuova della b; 0.1.1-prova.1 viene prima di 0.1.1. */
export function isNewer(a?: string, b?: string): boolean {
  if (!a || !b) return false
  const [mainA, preA] = a.split('-', 2)
  const [mainB, preB] = b.split('-', 2)
  const x = (mainA ?? '').split('.').map(n => parseInt(n, 10) || 0)
  const y = (mainB ?? '').split('.').map(n => parseInt(n, 10) || 0)
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] ?? 0) - (y[i] ?? 0)
    if (d) return d > 0
  }
  if (preA === preB) return false
  if (!preA) return true
  if (!preB) return false
  return preA.localeCompare(preB, 'en', { numeric: true }) > 0
}

async function readJson($: EngineInterface, path: string): Promise<any> {
  try {
    return JSON.parse(await $.fs.read(path))
  } catch {
    return undefined
  }
}

async function pluginsDir($: EngineInterface): Promise<string | undefined> {
  const home = (await $.env.get('HOME')) ?? (await $.env.get('USERPROFILE'))
  const config = (await $.env.get('CLAUDE_CONFIG_DIR')) ?? (home ? `${home}/.claude` : undefined)
  return config ? `${config}/plugins` : undefined
}

async function versionInstalled($: EngineInterface): Promise<string | undefined> {
  const dir = await pluginsDir($)
  if (!dir) return undefined
  const list = (await readJson($, `${dir}/installed_plugins.json`))?.plugins?.[PLUGIN_ID]
  if (!Array.isArray(list)) return undefined
  return (list.find(x => x?.scope === 'user') ?? list[0])?.version
}

/** Una volta al giorno, per tutte le chat insieme: il numero dell'ultima versione su GitHub. */
async function versionLatest($: EngineInterface, at: number): Promise<string | undefined> {
  const last = (await $.store.get('latestCheck')) as { t: number; v?: string } | undefined
  if (last && at - last.t < DAY) return last.v
  if (await $.env.get('CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC')) return last?.v
  await $.store.set('latestCheck', { t: at, v: last?.v }) // le altre chat aperte non ripetono il controllo
  let v = last?.v
  try {
    const r = await $.http.fetch(LATEST_URL)
    const found = r.ok ? JSON.parse(r.text)?.version : undefined
    if (typeof found === 'string') v = found
  } catch {
    // niente rete: si riprova domani
  }
  await $.store.set('latestCheck', { t: at, v })
  return v
}

type Auto = 'on' | 'off' | 'settings-off' | 'missing'

/** Vale prima la voce nelle impostazioni (extraKnownMarketplaces), poi known_marketplaces.json, poi spento. */
async function autoUpdate($: EngineInterface): Promise<Auto> {
  const known = (await $.settings.read({ key: 'extraKnownMarketplaces' })) as
    | Record<string, { autoUpdate?: boolean } | undefined>
    | undefined
  const fromSettings = known?.[MARKETPLACE]?.autoUpdate
  if (fromSettings === true) return 'on'
  if (fromSettings === false) return 'settings-off'
  const dir = await pluginsDir($)
  const entry = dir ? (await readJson($, `${dir}/known_marketplaces.json`))?.[MARKETPLACE] : undefined
  if (!entry) return 'missing'
  return entry.autoUpdate === true ? 'on' : 'off'
}

/** /gabbiere automatico: accende l'aggiornamento automatico, come l'interruttore di /plugin. */
async function turnOnAutoUpdate($: EngineInterface): Promise<Auto | 'already' | 'error'> {
  const state = await autoUpdate($)
  if (state === 'on') return 'already'
  if (state !== 'off') return state
  const path = `${await pluginsDir($)}/known_marketplaces.json`
  try {
    const known = JSON.parse(await $.fs.read(path))
    if (!known?.[MARKETPLACE]) return 'missing'
    known[MARKETPLACE].autoUpdate = true
    await $.fs.write(path, `${JSON.stringify(known, null, 2)}\n`)
    return (await autoUpdate($)) === 'on' ? 'on' : 'error'
  } catch {
    return 'error'
  }
}

/** offline: solo i file sul computer, senza rete (per /gabbiere, che deve rispondere subito). */
async function lookForUpdates($: EngineInterface, offline = false): Promise<void> {
  const at = await $.clock.now()
  const mine = (await readJson($, `${$.plugin.root}/.claude-plugin/plugin.json`))?.version
  const installed = await versionInstalled($)
  const latest = offline ? (await read($, versions)).latest : await versionLatest($, at)
  const auto = await autoUpdate($).catch(() => undefined)
  await update($, versions, () => ({ mine, installed, latest, auto }))
}

/** L'avviso sugli aggiornamenti, se serve: prima la chat rimasta indietro, poi la versione nuova. */
function updateNote(v: Versions, lang: Lang): string | undefined {
  const t = TEXT[lang]
  if (v.mine && isNewer(v.installed, v.mine)) return t.stale(v.mine, v.installed!)
  const here = v.installed ?? v.mine
  // con l'aggiornamento automatico acceso arriva da sola: niente da dire
  if (v.auto === 'on' || !here || !isNewer(v.latest, here)) return undefined
  return v.auto === 'off' ? t.newerAuto(v.latest!) : t.newer(v.latest!)
}

/**
 * Gabbiere non ha una riga fissa sullo schermo: l'avviso arriva come messaggio breve,
 * una volta per ogni versione nuova (per tutte le chat) e una volta per chat rimasta indietro.
 */
async function tellUpdate($: EngineInterface): Promise<void> {
  const lang = await read($, language)
  const v = await read($, versions)
  const note = updateNote(v, lang)
  if (!note) return
  const stale = v.mine && isNewer(v.installed, v.mine)
  if (stale) {
    // una volta per chat: il ricordo sta in questa sessione, non fra le chat
    if ((await read($, toldStale)) === v.installed) return
    await update($, toldStale, () => v.installed ?? '')
  } else {
    if ((await $.store.get('told:latest')) === v.latest) return
    await $.store.set('told:latest', v.latest)
  }
  $.ui.toast(note, { timeoutMs: 10_000 })
}

// ---------------------------------------------------------------------------

export const register: Register = on => {
  // Da Claude Code 2.1.334 session.start può arrivare due volte: il lavoro dell'avvio
  // (benvenuto, lettura da GitHub, giro ogni 10 minuti) si fa una volta sola.
  let started = false

  on('session.start', async ($, e, next) => {
    const result = await next(e)
    await update($, language, () => 'en')
    const lang = await detectLang($)
    await update($, language, () => lang)
    await update($, enabled, () => true)
    if ((await $.store.get('off')) === true) await update($, enabled, () => false)
    await $.command.register({
      name: 'gabbiere',
      description: TEXT[lang].cmdDescription,
      argumentHint: TEXT[lang].cmdHint,
    })
    if (started) return result
    started = true
    // Benvenuto: una volta sola, alla prima sessione dopo l'installazione.
    if ((await $.store.get('welcomed')) !== true) {
      await $.store.set('welcomed', true)
      $.ui.toast(TEXT[lang].welcome, { timeoutMs: 10_000 })
    }
    // Aggiornamenti: subito dopo l'avvio, poi ogni 10 minuti (la rete una volta al giorno).
    // Ogni 10 minuti rilegge anche se le righe sono state spente in un'altra chat.
    const look = () =>
      void (async () => {
        const off = (await $.store.get('off')) === true
        await update($, enabled, () => !off)
        await lookForUpdates($)
        await tellUpdate($)
      })().catch(() => undefined)
    $.clock.after(3_000, look)
    $.clock.every(LOOK_EVERY, look)
    return result
  })

  on('command.run', { command: 'gabbiere' }, async ($, e) => {
    const lang = await read($, language)
    const t = TEXT[lang]
    const arg = (e.args ?? '').trim().toLowerCase()
    if (ARG.off.includes(arg)) {
      await $.store.set('off', true)
      await update($, enabled, () => false)
      return { text: t.turnedOff }
    }
    if (ARG.on.includes(arg)) {
      await $.store.set('off', false)
      await update($, enabled, () => true)
      return { text: t.turnedOn }
    }
    if (ARG.auto.includes(arg)) {
      const done = await turnOnAutoUpdate($)
      await lookForUpdates($, true).catch(() => undefined)
      const text =
        done === 'on' ? t.autoDone
        : done === 'already' ? t.autoAlready
        : done === 'settings-off' ? t.autoSettingsOff
        : done === 'missing' ? t.autoMissing
        : t.autoError
      return { text }
    }
    await lookForUpdates($, true).catch(() => undefined)
    const v = await read($, versions)
    const note = updateNote(v, lang)
    const autoLine = v.auto ? t.cmdAuto[v.auto] : ''
    return {
      text: [
        t.cmdTitle,
        (await read($, enabled)) ? t.on : t.off,
        '',
        ...(note ? [note] : []),
        ...(v.mine ? [t.cmdVersion(v.mine)] : []),
        ...(autoLine ? [autoLine] : []),
        t.gift,
      ].join('\n'),
    }
  })

  on('ui.render', { component: 'ToolUse' }, async ($, e, next) => {
    const row = await next(e)
    // Vista completa (ctrl+o): si lascia tutto com'è.
    if (e.props.isExpanded) return row
    if (!(await read($, enabled))) return row
    const lang = await read($, language)
    const s = spiega(e.props.tool, e.props.input, lang)
    if (!s || !s.testo) return row
    const { Box, Text } = $.ui.resolve(e)
    return (
      <Box flexDirection="column">
        {row}
        {/* La frase va a capo se è lunga: mai tagliata. Il rientro tiene allineate le righe sotto. */}
        <Box paddingLeft={2}>{frase($, e, s, lang)}</Box>
      </Box>
    )
  })

  // Un gruppo di azioni chiuso (sull'app: «Eseguito 2 comandi…»). Senza questo l'app mette
  // le frasi delle azioni in fila su una riga sola e la taglia con «…»: qui una riga per
  // azione, che va a capo. Aperto, ogni azione ha già la sua riga.
  on('ui.render', { component: 'ToolGroup' }, async ($, e, next) => {
    const row = await next(e)
    if (e.props.isExpanded) return row
    if (!(await read($, enabled))) return row
    const lang = await read($, language)
    const tutte: Spiegazione[] = []
    for (const c of e.props.calls) {
      const s = spiega(c.tool, c.input, lang)
      if (!s || !s.testo) continue
      // due azioni di fila con la stessa frase: una riga sola
      if (tutte.length > 0 && tutte[tutte.length - 1]!.testo === s.testo) continue
      tutte.push(s)
    }
    if (tutte.length === 0) return row
    // Le delicate si vedono sempre; le altre fino a MAX_GRUPPO righe in tutto.
    const mostrate = tutte.filter((s, i) => s.attenzione || i < MAX_GRUPPO)
    const altre = tutte.length - mostrate.length
    const { Box, Text } = $.ui.resolve(e)
    return (
      <Box flexDirection="column">
        {row}
        <Box paddingLeft={2} flexDirection="column">
          {mostrate.map((s, i) => (
            <Box key={String(i)}>{frase($, e, s, lang)}</Box>
          ))}
          {altre > 0 ? (
            <Text dimColor wrap="wrap">
              {TEXT[lang].altre.replace('{n}', String(altre))}
            </Text>
          ) : null}
        </Box>
      </Box>
    )
  })
}
