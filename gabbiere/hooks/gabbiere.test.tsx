import { expect, test } from 'claude-code/testing'
import type { On } from 'claude-code'

// Le righe sotto le azioni, su tutte le superfici, e il comando /gabbiere.

const T0 = new Date(2026, 11, 7, 10, 0).getTime()

function row(tool: string, input: unknown, over: Record<string, unknown> = {}) {
  return {
    plugin: 'gabbiere',
    component: 'ToolUse',
    props: {
      tool_use_id: 'toolu_1',
      tool,
      input,
      isRunning: false,
      isErrored: false,
      isInterrupted: false,
      isExpanded: false,
      ...over,
    },
  } as const
}

type Env = { toasts: string[]; store: Map<string, unknown> }

function engine(on: On, macLang: 'it-IT' | 'en-US', store = new Map<string, unknown>()): Env {
  const env: Env = { toasts: [], store }
  on('clock.now', () => ({ value: T0 }))
  on('clock.after', () => new Promise(() => undefined))
  on('clock.every', () => new Promise(() => undefined))
  on('store.get', (_, e) => ({ value: store.get(e.key) }))
  on('store.set', (_, e) => (store.set(e.key, e.value), { value: undefined }))
  on('env.get', () => ({ value: undefined }))
  on('settings.read', () => ({ value: {} }))
  on('fs.read', () => ({ deny: 'file mancante' }))
  on('process.run', () => ({
    value: { exitCode: 0, stdout: `(\n    "${macLang}"\n)\n`, stderr: '', isStdoutTruncated: false, isStderrTruncated: false },
  }))
  on('ui.toast', (_, e) => (env.toasts.push(e.text), { value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('command.register', (_, e) => ({ value: { command: e.name } }))
  return env
}

async function start($: any) {
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
}

/** La riga di Gabbiere sotto l'azione, se c'è. */
async function line($: any, surface: string, tool: string, input: unknown, over = {}): Promise<string | undefined> {
  const ui = await $.ui.mount({ ...row(tool, input, over), surface })
  expect(await ui.keepsBeneath()).toBe(true) // la riga dell'app resta sempre
  const t = await ui.find({ type: 'Text', text: /↳|⚠/ })
  await ui.unmount()
  return t?.text
}

async function cmd($: any, args = ''): Promise<string> {
  return ((await $.command.run({ command: 'gabbiere', args } as any)) as any).text
}

for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
  test(`IT su ${surface}: riga normale, riga con ⚠ Attenzione, niente riga per Read`, async ($, on) => {
    engine(on, 'it-IT')
    await start($)
    expect(await line($, surface, 'Bash', { command: 'cd sito && npm install' })).toBe(
      '↳ Installa i pacchetti del progetto da internet',
    )
    expect(await line($, surface, 'Bash', { command: 'rm dist/a.js dist/b.js dist/c.js' })).toBe(
      '⚠ Attenzione: Cancella 3 file nella cartella dist',
    )
    expect(await line($, surface, 'Read', { file_path: '/x/prezzi.html' })).toBe(undefined)
    expect(await line($, surface, 'Edit', { file_path: '/x/prezzi.html' })).toBe(undefined)
  })
}

test('EN: the line follows the system language', async ($, on) => {
  engine(on, 'en-US')
  await start($)
  expect(await line($, 'desktop', 'Bash', { command: 'git push origin main' })).toBe(
    '⚠ Warning: Publishes the changes online (GitHub or similar)',
  )
  expect(await line($, 'terminal', 'PowerShell', { command: 'Get-ChildItem' })).toBe(
    '↳ Looks at what’s in this folder',
  )
})

test('frase lunga: va a capo, non viene tagliata', async ($, on) => {
  engine(on, 'it-IT')
  await start($)
  const cmd = 'cd sito && npm install && npm run build && git add . && git commit -m "x" && git push'
  const ui = await $.ui.mount({ ...row('Bash', { command: cmd }), surface: 'desktop' })
  const t = await ui.find({ type: 'Text', text: /⚠/ })
  await ui.unmount()
  expect((t as any)?.props?.wrap).toBe('wrap')
  expect(t?.text).toBe(
    '⚠ Attenzione: Installa i pacchetti del progetto da internet, poi avvia lo script «build» del progetto, poi prepara i file per il salvataggio nella cronologia (e altri 2 passi)',
  )
})

test('vista completa (ctrl+o): nessuna riga in più', async ($, on) => {
  engine(on, 'it-IT')
  await start($)
  expect(await line($, 'terminal', 'Bash', { command: 'rm -rf dist' }, { isExpanded: true })).toBe(undefined)
})

test('benvenuto una volta sola', async ($, on) => {
  const env = engine(on, 'it-IT')
  await start($)
  await start($)
  expect(env.toasts).toEqual([
    'Gabbiere è attivo: sotto ogni azione dell’AI trovi una riga che spiega cosa fa. Non devi fare niente. Per vedere lo stato scrivi /gabbiere · un regalo di GLP Labs',
  ])
})

test('IT: /gabbiere spegni e accendi; resta spento nelle chat che si aprono dopo', async ($, on) => {
  const env = engine(on, 'it-IT')
  await start($)
  expect(await cmd($)).toBe(
    [
      'Gabbiere · cosa fa l’AI, in parole semplici',
      'Acceso: sotto ogni azione dell’AI c’è una riga che spiega cosa fa. Non devi fare niente. Per toglierle scrivi /gabbiere spegni.',
      'Le righe con ⚠ segnano un’azione delicata (cancella, pubblica, cambia il computer). Se non te l’aspettavi, scrivi all’AI: «Fermati e spiegami perché».',
      '',
      'Gabbiere è un regalo di GLP Labs · glplabs.eu',
    ].join('\n'),
  )
  expect(await cmd($, 'spegni')).toBe(
    'Gabbiere è spento: sotto le azioni dell’AI non c’è più nessuna riga. Per rimetterle scrivi /gabbiere accendi.',
  )
  expect(await line($, 'desktop', 'Bash', { command: 'rm x' })).toBe(undefined)
  expect(await cmd($)).toContain('Spento: sotto le azioni dell’AI non c’è nessuna riga. Per rimetterle scrivi /gabbiere accendi.')
  // una chat nuova trova Gabbiere spento
  await start($)
  expect(await line($, 'desktop', 'Bash', { command: 'rm x' })).toBe(undefined)
  expect(await cmd($, 'Accendi')).toBe('Gabbiere è acceso: sotto ogni azione dell’AI torna la riga che spiega cosa fa.')
  expect(await line($, 'desktop', 'Bash', { command: 'rm x' })).toBe('⚠ Attenzione: Cancella x')
  expect(env.store.get('off')).toBe(false)
})

test('EN: /gabbiere off and on', async ($, on) => {
  engine(on, 'en-US')
  await start($)
  expect(await cmd($, 'off')).toBe('Gabbiere is off: there are no more lines under the AI’s actions. To bring them back, type /gabbiere on.')
  expect(await line($, 'desktop', 'Bash', { command: 'ls' })).toBe(undefined)
  expect(await cmd($, 'on')).toBe('Gabbiere is on: the line explaining each AI action is back.')
  expect(await line($, 'desktop', 'Bash', { command: 'ls' })).toBe('↳ Looks at what’s in this folder')
})

test('Windows in italiano: la lingua arriva dal registro', async ($, on) => {
  on('clock.now', () => ({ value: T0 }))
  on('clock.after', () => new Promise(() => undefined))
  on('clock.every', () => new Promise(() => undefined))
  on('store.get', () => ({ value: undefined }))
  on('store.set', () => ({ value: undefined }))
  on('env.get', () => ({ value: undefined }))
  on('ui.toast', () => ({ value: undefined }))
  on('process.run', (_, e) => {
    if (e.argv[0] === '/usr/bin/defaults') return { deny: 'non c’è su Windows' }
    return { value: { exitCode: 0, stdout: '\r\nHKEY_CURRENT_USER\\Control Panel\\International\r\n    LocaleName    REG_SZ    it-IT\r\n\r\n', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('command.register', (_, e) => ({ value: { command: e.name } }))
  await start($)
  expect(await line($, 'desktop', 'PowerShell', { command: 'Remove-Item -Recurse dist' })).toBe(
    '⚠ Attenzione: Cancella dist e tutto quello che contiene',
  )
})

// --- Gruppi di azioni chiusi: una riga per azione, che va a capo -----------------

function group(calls: Array<[string, unknown]>, over: Record<string, unknown> = {}) {
  return {
    plugin: 'gabbiere',
    component: 'ToolGroup',
    props: {
      calls: calls.map(([tool, input], i) => ({
        tool_use_id: `toolu_${i}`,
        tool,
        input,
        isRunning: false,
        isErrored: false,
        isInterrupted: false,
      })),
      isActive: false,
      isExpanded: false,
      ...over,
    },
  } as any
}

async function groupLines($: any, calls: Array<[string, unknown]>, over = {}): Promise<string[]> {
  const ui = await $.ui.mount({ ...group(calls, over), surface: 'desktop' })
  expect(await ui.keepsBeneath()).toBe(true)
  const out: string[] = []
  for (const t of await ui.findAll({ type: 'Text' })) if (t.text && /↳|⚠|…/.test(t.text)) out.push(t.text)
  await ui.unmount()
  return out
}

test('gruppo chiuso: una riga per azione, nessuna tagliata', async ($, on) => {
  engine(on, 'it-IT')
  await start($)
  const lines = await groupLines($, [
    ['Bash', { command: 'git log --oneline -3' }],
    ['Read', { file_path: '/a.md' }],
    ['Bash', { command: 'git log --oneline -3' }],
    ['Bash', { command: 'rm -rf build' }],
  ])
  expect(lines).toEqual([
    '↳ Guarda le modifiche nella cronologia del progetto',
    '⚠ Attenzione: Cancella build e tutto quello che contiene',
  ])
})

test('gruppo aperto o Gabbiere spento: niente righe in più', async ($, on) => {
  engine(on, 'it-IT')
  await start($)
  expect(await groupLines($, [['Bash', { command: 'ls' }]], { isExpanded: true })).toEqual([])
  await cmd($, 'spegni')
  expect(await groupLines($, [['Bash', { command: 'ls' }]])).toEqual([])
})

test('gruppo lungo: al massimo 6 righe, le delicate sempre', async ($, on) => {
  engine(on, 'en-US')
  await start($)
  const calls: Array<[string, unknown]> = []
  for (let i = 0; i < 9; i++) calls.push(['Bash', { command: `cat f${i}.txt` }])
  calls.push(['Bash', { command: 'git push --force' }])
  const lines = await groupLines($, calls)
  expect(lines.length).toBe(8)
  expect(lines[6]!.startsWith('⚠ Warning:')).toBe(true)
  expect(lines[7]).toBe('… and 3 more actions')
})

test('grep con testo vuoto e un passo in più: frasi giuste', async ($, on) => {
  engine(on, 'it-IT')
  await start($)
  expect(await line($, 'desktop', 'Bash', { command: 'grep -c "" CHANGELOG.md' })).toBe('↳ Conta le righe del file CHANGELOG.md')
  expect(await line($, 'desktop', 'Bash', { command: 'cat a.md && ls && git add . && git commit -m x && npm install && npm test' })).toMatch(/\(e altri 3 passi\)$/)
  expect(await line($, 'desktop', 'Bash', { command: 'grep -n x a.md && git log && ls hooks && cat p.json' })).toMatch(/\(e un altro passo\)$/)
})
