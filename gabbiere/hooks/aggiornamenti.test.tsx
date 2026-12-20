import { expect, test } from 'claude-code/testing'
import type { On } from 'claude-code'

// Aggiornamenti: versione di questa chat, versione installata e, solo per chi l'ha
// installato dal marketplace GitHub, ultima versione e aggiornamento automatico.
// Dalla libreria di Claude o da altri marketplace: niente rete e niente avvisi.
// Gabbiere non scrive mai i file di Claude Code.

const T0 = new Date(2026, 11, 7, 10, 0).getTime()
const HOUR = 3_600_000
const PLUGINS = '/Users/prova/.claude/plugins'
const WELCOME = /Gabbiere è attivo|Gabbiere is on: under/

type Env = {
  now: number
  mine: string
  installed?: string
  /** da quale marketplace è installato; undefined = cartella di prova (--plugin-dir) */
  marketplace?: string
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
    marketplace: 'gabbiere',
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
  let root = '/plugin' // la cartella di Gabbiere, letta dalla prima lettura del suo plugin.json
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
    if (e.path.endsWith('/.claude-plugin/plugin.json')) {
      root = e.path.slice(0, -'/.claude-plugin/plugin.json'.length)
      return { value: JSON.stringify({ version: env.mine }) }
    }
    if (e.path === `${PLUGINS}/installed_plugins.json` && env.installed) {
      // la copia installata sta accanto a quella di questa chat: …/cache/<marketplace>/gabbiere/<versione>
      const home = root.replace(/\/[^/]*$/, '')
      const plugins: Record<string, unknown> = {
        'altro@altro': [{ scope: 'user', version: '9.9.9', installPath: '/altrove/altro/9.9.9' }],
      }
      if (env.marketplace) {
        plugins[`gabbiere@${env.marketplace}`] = [
          { scope: 'user', version: env.installed, installPath: `${home}/${env.installed}` },
        ]
      }
      return { value: JSON.stringify({ version: 2, plugins }) }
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
    return { deny: 'Gabbiere non deve scrivere file' }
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
  expect(notes(env)).toEqual(['Gabbiere · è uscita la versione 0.1.1. Per averla scrivi /plugin, scegli Gabbiere e poi «Aggiorna».'])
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
  expect(notes(env)[1]).toBe('Gabbiere · è uscita la versione 0.1.2. Per averla scrivi /plugin, scegli Gabbiere e poi «Aggiorna».')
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
  expect(notes(env)).toEqual(['Gabbiere · è uscita la versione 0.1.1. Per averla scrivi /plugin, scegli Gabbiere e poi «Aggiorna».'])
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

test('GitHub, IT: /gabbiere spiega come accendere l’aggiornamento automatico e non scrive niente', async ($, on) => {
  const env = newEnv({ latest: '0.1.1' })
  engine(on, 'it-IT', env)
  await start($)
  expect(await cmd($)).toContain('Aggiornamento automatico spento: le versioni nuove non arrivano da sole. Per accenderlo scrivi /plugin, vai ai marketplace, scegli gabbiere e accendi l’aggiornamento automatico.')
  expect(await cmd($, 'automatico')).toContain('Gabbiere · cosa fa l’AI') // non è più un comando: mostra il riepilogo
  expect(env.writes).toEqual([])
})

test('GitHub, IT: aggiornamento automatico acceso → nessun avviso, arriva da sola', async ($, on) => {
  const env = newEnv({ latest: '0.1.1', known: { autoUpdate: true } })
  engine(on, 'it-IT', env)
  await start($)
  expect(notes(env)).toEqual([])
  const out = await cmd($)
  expect(out).toContain('Aggiornamento automatico acceso:')
  expect(out).not.toContain('è uscita')
})

test('IT: spento nelle impostazioni → lo dice e non tocca i file', async ($, on) => {
  const env = newEnv({ latest: '0.1.1', settingsAuto: false })
  engine(on, 'it-IT', env)
  await start($)
  expect(notes(env)).toEqual(['Gabbiere · è uscita la versione 0.1.1. Per averla scrivi /plugin, scegli Gabbiere e poi «Aggiorna».'])
  expect(await cmd($)).toContain(
    'Aggiornamento automatico spento nelle impostazioni di Claude Code. Per accenderlo chiedi alla tua AI: «Accendi l’aggiornamento automatico del marketplace gabbiere nelle impostazioni di Claude Code».',
  )
  expect(env.writes).toEqual([])
})

test('libreria di Claude: niente rete, niente avvisi sulle versioni nuove, niente GitHub', async ($, on) => {
  const env = newEnv({ marketplace: 'claude-plugins-official', latest: '0.1.4', known: undefined })
  engine(on, 'it-IT', env)
  await start($)
  env.now = T0 + 25 * HOUR
  await tick(env)
  expect(env.fetches).toEqual([])
  expect(notes(env)).toEqual([])
  const text = await cmd($)
  expect(text).toBe(
    [
      'Gabbiere · cosa fa l’AI, in parole semplici',
      'Acceso: sotto ogni azione dell’AI c’è una riga che spiega cosa fa. Non devi fare niente. Per toglierle scrivi /gabbiere spegni.',
      'Le righe con ⚠ segnano un’azione delicata (cancella, pubblica, cambia il computer). Se non te l’aspettavi, scrivi all’AI: «Fermati e spiegami perché».',
      '',
      'Gabbiere è un regalo di GLP Labs · glplabs.eu',
      'Versione 0.1.0',
    ].join('\n'),
  )
  expect(/GitHub|marketplace|\/plugin|automatico/i.test(text)).toBe(false)
  expect(env.writes).toEqual([])
})

test('libreria di Claude, EN: niente rete e niente avvisi anche in inglese', async ($, on) => {
  const env = newEnv({ marketplace: 'claude-plugins-official', latest: '0.1.4', known: undefined })
  engine(on, 'en-US', env)
  await start($)
  expect(env.fetches).toEqual([])
  expect(notes(env)).toEqual([])
  const text = await cmd($)
  expect(text.endsWith('Gabbiere is a gift from GLP Labs · glplabs.eu\nVersion 0.1.0')).toBe(true)
  expect(/GitHub|marketplace|\/plugin|auto-update|Automatic updates/i.test(text)).toBe(false)
})

test('libreria di Claude: chat rimasta indietro → solo «/reload-plugins»', async ($, on) => {
  const env = newEnv({ marketplace: 'claude-plugins-official', installed: '0.1.1', known: undefined })
  engine(on, 'it-IT', env)
  await start($)
  expect(env.fetches).toEqual([])
  expect(notes(env)).toEqual([
    'Gabbiere · la versione 0.1.1 è già installata, ma questa chat usa ancora la 0.1.0. Per usare la nuova scrivi /reload-plugins qui, oppure apri una chat nuova.',
  ])
})

test('cartella di prova (--plugin-dir): niente rete e niente avvisi', async ($, on) => {
  const env = newEnv({ marketplace: undefined, latest: '0.1.4' })
  engine(on, 'it-IT', env)
  await start($)
  expect(env.fetches).toEqual([])
  expect(notes(env)).toEqual([])
  expect(await cmd($)).toContain('Versione 0.1.0')
})

test('IT: chat rimasta indietro → avviso e /gabbiere', async ($, on) => {
  const env = newEnv({ installed: '0.1.1', latest: '0.1.1', known: { autoUpdate: true } })
  engine(on, 'it-IT', env)
  await start($)
  expect(notes(env)).toEqual(['Gabbiere · la versione 0.1.1 è già installata, ma questa chat usa ancora la 0.1.0. Per usare la nuova scrivi /reload-plugins qui, oppure apri una chat nuova.'])
  expect(await cmd($)).toBe(
    [
      'Gabbiere · cosa fa l’AI, in parole semplici',
      'Acceso: sotto ogni azione dell’AI c’è una riga che spiega cosa fa. Non devi fare niente. Per toglierle scrivi /gabbiere spegni.',
      'Le righe con ⚠ segnano un’azione delicata (cancella, pubblica, cambia il computer). Se non te l’aspettavi, scrivi all’AI: «Fermati e spiegami perché».',
      '',
      'Gabbiere · la versione 0.1.1 è già installata, ma questa chat usa ancora la 0.1.0. Per usare la nuova scrivi /reload-plugins qui, oppure apri una chat nuova.',
      'Aggiornamento automatico acceso: le versioni nuove arrivano da sole, quando riapri l’app Claude. Non devi fare niente.',
      '',
      'Gabbiere è un regalo di GLP Labs · glplabs.eu',
      'Versione 0.1.0',
    ].join('\n'),
  )
})

test('GitHub, EN: new version, then a chat left behind', async ($, on) => {
  const env = newEnv({ latest: '0.1.1' })
  engine(on, 'en-US', env)
  await start($)
  expect(notes(env)).toEqual(['Gabbiere · version 0.1.1 is out. To get it, type /plugin, pick Gabbiere, then “Update”.'])
  expect(await cmd($)).toContain('To turn them on, type /plugin, go to the marketplaces, pick gabbiere and turn on auto-update.')
  expect(env.writes).toEqual([])
  env.installed = '0.1.1'
  expect(await cmd($)).toContain('Gabbiere · version 0.1.1 is already installed, but this chat still runs 0.1.0. To use the new one, type /reload-plugins here, or open a new chat.')
})

test('tutto aggiornato: nessun avviso', async ($, on) => {
  const env = newEnv({})
  engine(on, 'it-IT', env)
  await start($)
  expect(notes(env)).toEqual([])
  expect(
    (await cmd($)).endsWith(
      'Aggiornamento automatico spento: le versioni nuove non arrivano da sole. Per accenderlo scrivi /plugin, vai ai marketplace, scegli gabbiere e accendi l’aggiornamento automatico.\n\nGabbiere è un regalo di GLP Labs · glplabs.eu\nVersione 0.1.0',
    ),
  ).toBe(true)
})

test('versioni di prova: 0.1.1-prova.2 dopo la prova.1, e la 0.1.1 vera dopo tutte e due', async ($, on) => {
  const env = newEnv({ mine: '0.1.1-prova.1', installed: '0.1.1-prova.2', latest: '0.1.0' })
  engine(on, 'it-IT', env)
  await start($)
  expect(notes(env)).toEqual([
    'Gabbiere · la versione 0.1.1-prova.2 è già installata, ma questa chat usa ancora la 0.1.1-prova.1. Per usare la nuova scrivi /reload-plugins qui, oppure apri una chat nuova.',
  ])
  env.mine = '0.1.1-prova.2'
  env.latest = '0.1.1'
  env.now = T0 + 25 * HOUR
  await tick(env)
  expect(notes(env)[1]).toBe('Gabbiere · è uscita la versione 0.1.1. Per averla scrivi /plugin, scegli Gabbiere e poi «Aggiorna».')
})

test('ultima versione nota: «Tutto a posto» e la versione in fondo', async ($, on) => {
  const env = newEnv({ latest: '0.1.0', known: { autoUpdate: true } })
  engine(on, 'it-IT', env)
  await start($)
  expect(notes(env)).toEqual([])
  const out = await cmd($)
  expect(out).toContain('Tutto a posto: hai l’ultima versione.')
  expect(out.split('\n').at(-1)).toBe('Versione 0.1.0')
})
