import { expect, test } from 'claude-code/testing'
import type { On } from 'claude-code'

// Aggiornamenti, come Ampolletta 0.1.3: versione di questa chat, versione installata,
// ultima su GitHub, aggiornamento automatico e il comando /gabbiere automatico.
// Gabbiere non ha una riga fissa: l'avviso è un messaggio breve, una volta sola.

const T0 = new Date(2026, 11, 7, 10, 0).getTime()
const HOUR = 3_600_000
const PLUGINS = '/Users/prova/.claude/plugins'
const WELCOME = /Gabbiere è attivo|Gabbiere is on: under/

type Env = {
  now: number
  mine: string
  installed?: string
  latest?: string
  /** autoUpdate nelle impostazioni (extraKnownMarketplaces); assente = non impostato */
  settingsAuto?: boolean
  /** la voce di Gabbiere in known_marketplaces.json; undefined = non c'è */
  known?: { autoUpdate?: boolean }
  fetches: string[]
  writes: { path: string; text: string }[]
  commands: string[][]
  toasts: string[]
  offline?: boolean
  /** i giri ogni 10 minuti in attesa: uno per ogni timer acceso */
  ticks: (() => void)[]
}

function newEnv(over: Partial<Env>): Env {
  return {
    now: T0,
    mine: '0.1.0',
    installed: '0.1.0',
    latest: '0.1.0',
    known: { autoUpdate: false },
    fetches: [],
    writes: [],
    commands: [],
    toasts: [],
    ticks: [],
    ...over,
  }
}

function engine(on: On, macLang: 'it-IT' | 'en-US', env: Env) {
  const store = new Map<string, unknown>()
  on('clock.now', () => ({ value: env.now }))
  on('clock.after', () => ({ value: undefined })) // il controllo parte subito
  on('clock.every', () => new Promise(r => env.ticks.push(() => r({ value: undefined })))) // parte con tick()
  on('store.get', (_, e) => ({ value: store.get(e.key) }))
  on('store.set', (_, e) => (store.set(e.key, e.value), { value: undefined }))
  on('env.get', (_, e) =>
    ({
      value: ({ HOME: '/Users/prova', ...(env.offline ? { CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1' } : {}) } as Record<string, string>)[e.name],
    }),
  )
  on('settings.read', () => ({
    value:
      env.settingsAuto === undefined ? {} : { extraKnownMarketplaces: { gabbiere: { autoUpdate: env.settingsAuto } } },
  }))
  on('fs.read', (_, e) => {
    if (e.path.endsWith('/.claude-plugin/plugin.json')) return { value: JSON.stringify({ version: env.mine }) }
    if (e.path === `${PLUGINS}/installed_plugins.json` && env.installed) {
      return {
        value: JSON.stringify({ version: 2, plugins: { 'gabbiere@gabbiere': [{ scope: 'user', version: env.installed }] } }),
      }
    }
    if (e.path === `${PLUGINS}/known_marketplaces.json` && env.known) {
      return {
        value: JSON.stringify({
          altro: { source: { source: 'github', repo: 'x/y' } },
          gabbiere: { source: { source: 'github', repo: 'glplabs/gabbiere' }, ...env.known },
        }),
      }
    }
    return { deny: 'file mancante' }
  })
  on('fs.write', (_, e) => {
    env.writes.push({ path: e.path, text: e.text })
    if (e.path === `${PLUGINS}/known_marketplaces.json`) env.known = JSON.parse(e.text).gabbiere
    return { value: undefined }
  })
  on('http.fetch', (_, e) => {
    env.fetches.push(e.url)
    return { value: { status: 200, ok: true, headers: {}, text: JSON.stringify({ version: env.latest }) } }
  })
  on('process.run', (_, e) => {
    env.commands.push([...e.argv])
    return {
      value: { exitCode: 0, stdout: `(\n    "${macLang}"\n)\n`, stderr: '', isStdoutTruncated: false, isStderrTruncated: false },
    }
  })
  on('ui.toast', (_, e) => (env.toasts.push(e.text), { value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('command.register', (_, e) => ({ value: { command: e.name } }))
}

// lascia finire il controllo partito in sottofondo
async function settle() {
  await new Promise(r => (globalThis as any).setTimeout(r, 30))
}

/** Gli avvisi sugli aggiornamenti (senza il benvenuto). */
const notes = (env: Env) => env.toasts.filter(t => !WELCOME.test(t))

async function start($: any) {
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await settle()
}

// passano 10 minuti: parte il giro di ogni timer acceso
async function tick(env: Env) {
  const now = env.ticks.splice(0)
  now.forEach(go => go())
  await settle()
}

async function cmd($: any, args = ''): Promise<string> {
  return ((await $.command.run({ command: 'gabbiere', args } as any)) as any).text
}

test('IT: versione nuova, aggiornamento spento → un avviso solo; GitHub letto una volta al giorno, solo il numero', async ($, on) => {
  const env = newEnv({ latest: '0.1.1' })
  engine(on, 'it-IT', env)
  await start($)
  expect(env.fetches).toEqual(['https://raw.githubusercontent.com/glplabs/gabbiere/main/gabbiere/.claude-plugin/plugin.json'])
  expect(notes(env)).toEqual(['Gabbiere · è uscita la 0.1.1: scrivi /gabbiere automatico e si aggiorna da solo'])
  // nessun comando dell'app: solo la lingua del Mac
  expect(env.commands.every(c => c[0] === '/usr/bin/defaults')).toBe(true)

  env.now = T0 + 5 * HOUR // lo stesso giorno non ricontrolla e non ripete l'avviso
  await tick(env)
  expect(env.fetches.length).toBe(1)
  expect(notes(env).length).toBe(1)
  env.now = T0 + 25 * HOUR // il giorno dopo controlla, ma la stessa versione non si ripete
  await tick(env)
  expect(env.fetches.length).toBe(2)
  expect(notes(env).length).toBe(1)
  env.latest = '0.1.2'
  env.now = T0 + 50 * HOUR
  await tick(env)
  expect(notes(env)[1]).toBe('Gabbiere · è uscita la 0.1.2: scrivi /gabbiere automatico e si aggiorna da solo')
})

test('avvio doppio (Claude Code 2.1.334 e dopo): il lavoro dell’avvio si fa una volta sola', async ($, on) => {
  const env = newEnv({ latest: '0.1.1' })
  engine(on, 'it-IT', env)
  await Promise.all([
    $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true }),
    $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true }),
  ])
  await settle()
  await start($) // e una terza volta, dopo
  expect(env.fetches.length).toBe(1) // GitHub letto una volta
  expect(env.toasts.filter(t => WELCOME.test(t)).length).toBe(1) // benvenuto una volta
  expect(notes(env)).toEqual(['Gabbiere · è uscita la 0.1.1: scrivi /gabbiere automatico e si aggiorna da solo'])
  expect(env.ticks.length).toBe(1) // un solo giro ogni 10 minuti
  expect(await cmd($)).toContain('Versione 0.1.0')
})

test('CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: nessun controllo in rete', async ($, on) => {
  const env = newEnv({ latest: '0.1.1', offline: true })
  engine(on, 'it-IT', env)
  await start($)
  expect(env.fetches).toEqual([])
  expect(notes(env)).toEqual([])
})

test('IT: /gabbiere automatico accende l’aggiornamento come /plugin › Marketplaces', async ($, on) => {
  const env = newEnv({ latest: '0.1.1' })
  engine(on, 'it-IT', env)
  await start($)
  expect(await cmd($)).toContain('Aggiornamento automatico: spento · scrivi /gabbiere automatico per accenderlo')

  expect(await cmd($, 'automatico')).toBe(
    'Aggiornamento automatico acceso: da ora Gabbiere si aggiorna da solo. La versione nuova arriva nelle chat che apri dopo; in una chat già aperta basta scrivere /reload-plugins.',
  )
  expect(env.writes.length).toBe(1)
  const written = JSON.parse(env.writes[0]!.text)
  expect(written.gabbiere.autoUpdate).toBe(true)
  expect(written.gabbiere.source).toEqual({ source: 'github', repo: 'glplabs/gabbiere' }) // il resto non cambia
  expect(written.altro).toEqual({ source: { source: 'github', repo: 'x/y' } })
  const out = await cmd($)
  expect(out).toContain('Aggiornamento automatico: acceso')
  expect(out).not.toContain('è uscita') // arriverà da sola

  // la seconda volta non riscrive niente
  expect(await cmd($, 'automatico')).toBe('L’aggiornamento automatico di Gabbiere è già acceso.')
  expect(env.writes.length).toBe(1)
})

test('IT: spento nelle impostazioni → lo dice e non tocca i file', async ($, on) => {
  const env = newEnv({ latest: '0.1.1', settingsAuto: false })
  engine(on, 'it-IT', env)
  await start($)
  expect(notes(env)).toEqual(['Gabbiere · è uscita la 0.1.1: /plugin › Gabbiere › Aggiorna'])
  expect(await cmd($, 'automatico')).toBe(
    'L’aggiornamento automatico è spento nelle impostazioni di Claude Code (extraKnownMarketplaces › gabbiere › autoUpdate): va acceso lì.',
  )
  expect(env.writes).toEqual([])
})

test('IT: non installato dal marketplace → lo dice e non tocca i file', async ($, on) => {
  const env = newEnv({ known: undefined })
  engine(on, 'it-IT', env)
  await start($)
  expect(await cmd($, 'automatico')).toBe(
    'Questo Gabbiere non è stato installato dal marketplace «gabbiere»: l’aggiornamento automatico non si accende da qui.',
  )
  expect(env.writes).toEqual([])
})

test('IT: chat rimasta indietro → avviso e /gabbiere', async ($, on) => {
  const env = newEnv({ installed: '0.1.1', latest: '0.1.1', known: { autoUpdate: true } })
  engine(on, 'it-IT', env)
  await start($)
  expect(notes(env)).toEqual(['Gabbiere · questa chat usa la 0.1.0, è installata la 0.1.1: scrivi /reload-plugins'])
  expect(await cmd($)).toBe(
    [
      'Gabbiere · cosa fa l’AI, in parole semplici',
      'Righe sotto le azioni dell’AI: accese · scrivi /gabbiere spegni per toglierle',
      '',
      'Gabbiere · questa chat usa la 0.1.0, è installata la 0.1.1: scrivi /reload-plugins',
      'Versione 0.1.0',
      'Aggiornamento automatico: acceso',
      'Gabbiere è un regalo di GLP Labs · glplabs.eu',
    ].join('\n'),
  )
})

test('EN: new version, /gabbiere auto, a chat left behind', async ($, on) => {
  const env = newEnv({ latest: '0.1.1' })
  engine(on, 'en-US', env)
  await start($)
  expect(notes(env)).toEqual(['Gabbiere · 0.1.1 is out: type /gabbiere auto and it updates by itself'])
  expect(await cmd($, 'auto')).toBe(
    'Automatic updates are on: from now on Gabbiere updates by itself. A new version reaches the chats you open next; in a chat that is already open, type /reload-plugins.',
  )
  env.installed = '0.1.1'
  expect(await cmd($)).toContain('Gabbiere · this chat runs 0.1.0, 0.1.1 is installed: type /reload-plugins')
})

test('tutto aggiornato: nessun avviso', async ($, on) => {
  const env = newEnv({})
  engine(on, 'it-IT', env)
  await start($)
  expect(notes(env)).toEqual([])
  expect(
    (await cmd($)).endsWith(
      'Versione 0.1.0\nAggiornamento automatico: spento · scrivi /gabbiere automatico per accenderlo\nGabbiere è un regalo di GLP Labs · glplabs.eu',
    ),
  ).toBe(true)
})

test('versioni di prova: 0.1.1-prova.2 dopo la prova.1, e la 0.1.1 vera dopo tutte e due', async ($, on) => {
  const env = newEnv({ mine: '0.1.1-prova.1', installed: '0.1.1-prova.2', latest: '0.1.0' })
  engine(on, 'it-IT', env)
  await start($)
  expect(notes(env)).toEqual([
    'Gabbiere · questa chat usa la 0.1.1-prova.1, è installata la 0.1.1-prova.2: scrivi /reload-plugins',
  ])
  env.mine = '0.1.1-prova.2'
  env.latest = '0.1.1'
  env.now = T0 + 25 * HOUR
  await tick(env)
  expect(notes(env)[1]).toBe('Gabbiere · è uscita la 0.1.1: scrivi /gabbiere automatico e si aggiorna da solo')
})
