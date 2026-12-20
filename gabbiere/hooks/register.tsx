// Gabbiere · cosa fa l'AI, in parole semplici, sotto ogni azione.
// Sotto ogni azione dell'AI una riga che la spiega; le azioni delicate iniziano con
// «⚠ Attenzione:». Regole fisse (spiega.ts): non chiama l'AI e non consuma i limiti.
// L'unica cosa che va in rete, e solo se installato dal marketplace GitHub: una volta
// al giorno legge il numero dell'ultima versione, senza mandare niente.
import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Lang, Spiegazione, Versions } from '../types'

type AutoUpdate = 'on' | 'off' | 'settings-off' | undefined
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
    cmdDescription: 'Gabbiere: vedi se è acceso e aggiornato, accendilo o spegnilo',
    cmdHint: '[spegni | accendi]',
    cmdTitle: 'Gabbiere · cosa fa l’AI, in parole semplici',
    altre: '… e altre {n} azioni',
    on: 'Acceso: sotto ogni azione dell’AI c’è una riga che spiega cosa fa. Non devi fare niente. Per toglierle scrivi /gabbiere spegni.',
    off: 'Spento: sotto le azioni dell’AI non c’è nessuna riga. Per rimetterle scrivi /gabbiere accendi.',
    warn: 'Le righe con ⚠ segnano un’azione delicata (cancella, pubblica, cambia il computer). Se non te l’aspettavi, scrivi all’AI: «Fermati e spiegami perché».',
    turnedOn: 'Gabbiere è acceso: sotto ogni azione dell’AI torna la riga che spiega cosa fa.',
    turnedOff: 'Gabbiere è spento: sotto le azioni dell’AI non c’è più nessuna riga. Per rimetterle scrivi /gabbiere accendi.',
    welcome: 'Gabbiere è attivo: sotto ogni azione dell’AI trovi una riga che spiega cosa fa. Non devi fare niente. Per vedere lo stato scrivi /gabbiere · un regalo di GLP Labs',
    gift: 'Gabbiere è un regalo di GLP Labs · glplabs.eu',
    stale: (mine: string, inst: string) =>
      `Gabbiere · la versione ${inst} è già installata, ma questa chat usa ancora la ${mine}. Per usare la nuova scrivi /reload-plugins qui, oppure apri una chat nuova.`,
    newer: (v: string) =>
      `Gabbiere · è uscita la versione ${v}. Per averla scrivi /plugin, scegli Gabbiere e poi «Aggiorna».`,
    allGood: 'Tutto a posto: hai l’ultima versione.',
    cmdVersion: (v: string) => `Versione ${v}`,
    cmdAuto: {
      on: 'Aggiornamento automatico acceso: le versioni nuove arrivano da sole, quando riapri l’app Claude. Non devi fare niente.',
      off: 'Aggiornamento automatico spento: le versioni nuove non arrivano da sole. Per accenderlo scrivi /plugin, vai ai marketplace, scegli gabbiere e accendi l’aggiornamento automatico.',
      'settings-off':
        'Aggiornamento automatico spento nelle impostazioni di Claude Code. Per accenderlo chiedi alla tua AI: «Accendi l’aggiornamento automatico del marketplace gabbiere nelle impostazioni di Claude Code».',
    },
  },
  en: {
    cmdDescription: 'Gabbiere: see if it’s on and up to date, turn it on or off',
    cmdHint: '[off | on]',
    cmdTitle: 'Gabbiere · what the AI is doing, in plain words',
    altre: '… and {n} more actions',
    on: 'On: under each AI action there’s a line saying what it does. Nothing to do. To hide them, type /gabbiere off.',
    off: 'Off: there are no lines under the AI’s actions. To bring them back, type /gabbiere on.',
    warn: 'Lines with ⚠ mark a delicate action (deleting, publishing, changing the computer). If you didn’t expect it, tell the AI: “Stop and explain why.”',
    turnedOn: 'Gabbiere is on: the line explaining each AI action is back.',
    turnedOff: 'Gabbiere is off: there are no more lines under the AI’s actions. To bring them back, type /gabbiere on.',
    welcome: 'Gabbiere is on: under each AI action there’s a line saying what it does. Nothing to do. To see its status, type /gabbiere · a gift from GLP Labs',
    gift: 'Gabbiere is a gift from GLP Labs · glplabs.eu',
    stale: (mine: string, inst: string) =>
      `Gabbiere · version ${inst} is already installed, but this chat still runs ${mine}. To use the new one, type /reload-plugins here, or open a new chat.`,
    newer: (v: string) =>
      `Gabbiere · version ${v} is out. To get it, type /plugin, pick Gabbiere, then “Update”.`,
    allGood: 'All good: you have the latest version.',
    cmdVersion: (v: string) => `Version ${v}`,
    cmdAuto: {
      on: 'Automatic updates on: new versions arrive by themselves when you reopen the Claude app. Nothing to do.',
      off: 'Automatic updates off: new versions don’t arrive by themselves. To turn them on, type /plugin, go to the marketplaces, pick gabbiere and turn on auto-update.',
      'settings-off':
        'Automatic updates are off in the Claude Code settings. To turn them on, ask your AI: “Turn on automatic updates for the gabbiere marketplace in the Claude Code settings.”',
    },
  },
} as const

const ARG = {
  off: ['spegni', 'spento', 'spegnere', 'off', 'disattiva', 'stop', 'nascondi', 'hide'],
  on: ['accendi', 'acceso', 'accendere', 'on', 'attiva', 'start', 'mostra', 'show'],
}

// ---------------------------------------------------------------------------
// Lingua: quella del sistema (it se è in italiano, altrimenti en).
// Mac: le lingue preferite; Windows: la lingua di sistema dal registro (solo lettura); Linux: la variabile LANG.

/** La prima parte del risultato di un comando, in minuscolo; undefined se il comando non c'è o non riesce. */
function firstMatch(r: { exitCode: number; stdout: string }, pattern: RegExp): string | undefined {
  if (r.exitCode !== 0) return undefined
  return r.stdout.match(pattern)?.[1]?.toLowerCase()
}

async function detectLang($: EngineInterface): Promise<Lang> {
  const forced = (await $.env.get('GABBIERE_LANG'))?.toLowerCase()
  if (forced === 'it' || forced === 'en') return forced
  let code: string | undefined
  try {
    const r = await $.process.run(['/usr/bin/defaults', 'read', '-g', 'AppleLanguages'], { timeoutMs: 4000 })
    code = firstMatch(r, /"?([a-zA-Z]{2})[-_"\s,]/)
  } catch {
    code = undefined // non è un Mac
  }
  if (!code) {
    try {
      const r = await $.process.run(['reg', 'query', 'HKCU\\Control Panel\\International', '/v', 'LocaleName'], { timeoutMs: 4000 })
      code = firstMatch(r, /LocaleName\s+REG_SZ\s+([a-zA-Z]{2})/)
    } catch {
      code = undefined // non è Windows
    }
  }
  if (!code) code = ((await $.env.get('LANG')) ?? '').slice(0, 2).toLowerCase()
  return code === 'it' ? 'it' : 'en'
}

// ---------------------------------------------------------------------------
// Aggiornamenti. Chi ha installato Gabbiere dalla libreria dei plugin di Claude o da
// un altro marketplace riceve gli aggiornamenti da lì: Gabbiere non va in rete e non
// dà avvisi sulle versioni nuove. Solo chi l'ha installato dal marketplace
// glplabs/gabbiere su GitHub riceve, una volta al giorno, il numero dell'ultima
// versione da raw.githubusercontent.com e l'avviso se ce n'è una nuova.
// Gabbiere legge soltanto i file di Claude Code: non ne scrive nessuno.

const MARKETPLACE = 'gabbiere'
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

const slash = (path: string) => path.replace(/\\/g, '/').replace(/\/+$/, '')
const parent = (path: string) => slash(path).replace(/\/[^/]*$/, '')

/**
 * Da quale marketplace viene la copia che gira in questa chat, e quale versione
 * di quel marketplace è installata. installed_plugins.json elenca le copie
 * installate con la loro cartella: è la nostra se ha la stessa cartella madre
 * (…/cache/<marketplace>/gabbiere/<versione>), anche se la versione è cambiata.
 */
async function whereFrom($: EngineInterface): Promise<{ marketplace?: string; installed?: string }> {
  const dir = await pluginsDir($)
  const plugins = dir ? (await readJson($, `${dir}/installed_plugins.json`))?.plugins : undefined
  if (!plugins || typeof plugins !== 'object') return {}
  const home = parent($.plugin.root)
  for (const [id, list] of Object.entries(plugins as Record<string, unknown>)) {
    if (!id.startsWith('gabbiere@') || !Array.isArray(list)) continue
    const mine = list.filter(x => typeof x?.installPath === 'string' && parent(x.installPath) === home)
    if (mine.length === 0) continue
    return {
      marketplace: id.slice('gabbiere@'.length),
      installed: (mine.find(x => x?.scope === 'user') ?? mine[0])?.version,
    }
  }
  return {}
}

/** Una volta al giorno, per tutte le chat insieme: il numero dell'ultima versione su GitHub. */
async function versionLatest($: EngineInterface, at: number): Promise<string | undefined> {
  const last = (await $.store.get('latestCheck')) as { t: number; v?: string } | undefined
  if (last && at - last.t < DAY) return last.v
  if (await $.env.get('CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC')) return last?.v
  await $.store.set('latestCheck', { t: at, v: last?.v }) // le altre chat aperte non ripetono il controllo
  let v = last?.v
  try {
    const r = await $.http.fetch('https://raw.githubusercontent.com/glplabs/gabbiere/main/gabbiere/.claude-plugin/plugin.json')
    const found = r.ok ? JSON.parse(r.text)?.version : undefined
    if (typeof found === 'string') v = found
  } catch {
    // niente rete: si riprova domani
  }
  await $.store.set('latestCheck', { t: at, v })
  return v
}

/**
 * Solo per il marketplace GitHub: l'aggiornamento automatico è acceso? Vale prima
 * la voce nelle impostazioni (extraKnownMarketplaces), poi known_marketplaces.json.
 * Solo lettura: lo accende l'utente da /plugin › Marketplaces.
 */
async function autoUpdate($: EngineInterface): Promise<AutoUpdate> {
  try {
    const raw = await $.settings.read({ key: 'extraKnownMarketplaces' })
    const known = raw as Record<string, { autoUpdate?: boolean } | undefined> | undefined
    const fromSettings = known?.[MARKETPLACE]?.autoUpdate
    if (fromSettings === true) return 'on'
    if (fromSettings === false) return 'settings-off'
    const dir = await pluginsDir($)
    const entry = dir ? (await readJson($, `${dir}/known_marketplaces.json`))?.[MARKETPLACE] : undefined
    if (!entry) return undefined
    return entry.autoUpdate === true ? 'on' : 'off'
  } catch {
    return undefined
  }
}

/** offline: solo i file sul computer, senza rete (per /gabbiere, che deve rispondere subito). */
async function lookForUpdates($: EngineInterface, offline = false): Promise<void> {
  const at = await $.clock.now()
  const mine = (await readJson($, `${$.plugin.root}/.claude-plugin/plugin.json`))?.version
  const { marketplace, installed } = await whereFrom($)
  if (marketplace !== MARKETPLACE) {
    // libreria di Claude, altro marketplace o cartella di prova: niente rete, niente avvisi sulle versioni nuove
    await update($, versions, () => ({ mine, installed, source: 'other' as const }))
    return
  }
  const latest = offline ? (await read($, versions)).latest : await versionLatest($, at)
  const auto = await autoUpdate($)
  await update($, versions, () => ({ mine, installed, latest, auto, source: 'github' as const }))
}

/** Si sa che è l'ultima: la versione su GitHub è nota e non più nuova di quella in uso. */
function upToDate(v: Versions): boolean {
  const here = v.installed ?? v.mine
  return !!here && !!v.latest && !isNewer(v.latest, here) && !(v.mine && isNewer(v.installed, v.mine))
}

/** L'avviso sugli aggiornamenti, se serve: prima la chat rimasta indietro, poi la versione nuova. */
function updateNote(v: Versions, lang: Lang): string | undefined {
  const t = TEXT[lang]
  if (v.mine && isNewer(v.installed, v.mine)) return t.stale(v.mine, v.installed!)
  const here = v.installed ?? v.mine
  // solo da GitHub; con l'aggiornamento automatico acceso arriva da sola: niente da dire
  if (v.source !== 'github' || v.auto === 'on' || !here || !isNewer(v.latest, here)) return undefined
  return t.newer(v.latest!)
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
    await lookForUpdates($, true).catch(() => undefined)
    const v = await read($, versions)
    const note = updateNote(v, lang)
    const autoLine = v.source === 'github' && v.auto ? t.cmdAuto[v.auto] : ''
    return {
      text: [
        t.cmdTitle,
        (await read($, enabled)) ? t.on : t.off,
        t.warn,
        '',
        // Aggiornamenti: cosa fare, oppure «tutto a posto» quando si sa che è l'ultima.
        ...(note ? [note] : upToDate(v) ? [t.allGood] : []),
        ...(autoLine ? [autoLine] : []),
        '',
        t.gift,
        // La versione in fondo, letta dal plugin.json di questa copia di Gabbiere.
        ...(v.mine ? [t.cmdVersion(v.mine)] : []),
      ]
        .filter((x, i, all) => x !== '' || (i > 0 && all[i - 1] !== ''))
        .join('\n'),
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
