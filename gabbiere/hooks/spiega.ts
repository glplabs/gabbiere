// Gabbiere · le regole fisse che trasformano un'azione dell'AI in una frase semplice.
// Niente AI e niente rete: solo il testo del comando. Italiano e inglese.
import type { Lang, Spiegazione } from '../types'

// ---------------------------------------------------------------------------
// Frasi

type P = { it: string; en: string }
const p = (it: string, en: string): P => ({ it, en })

/** Nome dell'ultima parte di un percorso: /a/b/prezzi.html → prezzi.html. */
export function nome(s: unknown): string {
  const t = typeof s === 'string' ? s.replace(/^['"]|['"]$/g, '') : ''
  const parti = t.split(/[\\/]/).filter(Boolean)
  return parti[parti.length - 1] ?? t
}

/** La cartella che contiene il file: /a/dist/x.js → dist. */
function cartella(s: string): string {
  const parti = s.replace(/^['"]|['"]$/g, '').split(/[\\/]/).filter(Boolean)
  return parti.length > 1 ? parti[parti.length - 2]! : ''
}

const corto = (s: string, n = 40) => (s.length > n ? `${s.slice(0, n - 1)}…` : s)
const dominio = (s: string): string => s.match(/https?:\/\/([^/\s'"]+)/)?.[1] ?? ''
const conDominio = (s: string) => {
  const d = dominio(s)
  return d ? ` (${d})` : ''
}

// ---------------------------------------------------------------------------
// Il comando a pezzi: toglie i testi dei «here document», divide in passi
// (&&, ||, ;, a capo, |) e ogni passo in parole, rispettando le virgolette.

function senzaHeredoc(cmd: string): string {
  let out = ''
  let rest = cmd
  for (;;) {
    const m = rest.match(/<<-?\s*(['"]?)([A-Za-z_][\w-]*)\1/)
    if (!m || m.index === undefined) return out + rest
    const fine = rest.indexOf('\n', m.index)
    if (fine < 0) return out + rest
    out += rest.slice(0, fine)
    const dopo = rest.slice(fine + 1)
    const chiusa = new RegExp(`^\\s*${m[2]}\\s*$`, 'm').exec(dopo)
    rest = chiusa ? dopo.slice(chiusa.index + chiusa[0].length) : ''
  }
}

type Passo = { parole: string[]; testo: string; tubo: boolean }

/** Divide il comando in passi; `tubo` è vero se il passo riceve il risultato del precedente (|). */
export function passi(cmd: string): Passo[] {
  const s = senzaHeredoc(cmd)
  const out: Passo[] = []
  let cur = ''
  let q: string | null = null
  let tubo = false
  let profondita = 0
  const chiudi = (prossimoTubo: boolean) => {
    const t = cur.trim()
    if (t) out.push({ parole: parole(t), testo: t, tubo })
    cur = ''
    tubo = prossimoTubo
  }
  for (let i = 0; i < s.length; i++) {
    const c = s[i]!
    const due = s.slice(i, i + 2)
    if (q) {
      if (c === '\\' && q === '"') {
        cur += c + (s[i + 1] ?? '')
        i++
        continue
      }
      if (c === q) q = null
      cur += c
      continue
    }
    if (c === '\\' && s[i + 1] === '\n') {
      i++
      cur += ' '
      continue
    }
    if (c === '"' || c === "'") {
      q = c
      cur += c
      continue
    }
    if (due === '$(') profondita++
    if (c === ')' && profondita > 0) profondita--
    if (profondita > 0) {
      cur += c
      continue
    }
    if (due === '&&' || due === '||') {
      chiudi(false)
      i++
      continue
    }
    if (c === ';' || c === '\n') {
      chiudi(false)
      continue
    }
    if (c === '|' && s[i - 1] !== '>') {
      chiudi(true)
      continue
    }
    if (c === '&' && s[i - 1] !== '>' && s[i + 1] !== '>' && s[i - 1] !== '<') {
      chiudi(false) // comando lanciato in sottofondo
      continue
    }
    cur += c
  }
  chiudi(false)
  return out
}

/** Le parole di un passo, senza virgolette e senza i reindirizzamenti (2>&1, >/dev/null). */
export function parole(t: string): string[] {
  const out: string[] = []
  let w = ''
  let q: string | null = null
  let ha = false
  for (let i = 0; i < t.length; i++) {
    const c = t[i]!
    if (q) {
      if (c === q) q = null
      else w += c
      continue
    }
    if (c === '"' || c === "'") {
      q = c
      ha = true
      continue
    }
    if (/\s/.test(c)) {
      if (w || ha) out.push(w)
      w = ''
      ha = false
      continue
    }
    w += c
  }
  if (w || ha) out.push(w)
  return out
}

/** Toglie i reindirizzamenti; dice in quale file scrive il passo (> file, >> file, | tee file). */
function reindirizzamenti(w: string[]): { resto: string[]; scrive?: string } {
  const resto: string[] = []
  let scrive: string | undefined
  for (let i = 0; i < w.length; i++) {
    const x = w[i]!
    const m = x.match(/^(\d?|&)(>>?)(.*)$/)
    if (m) {
      const dest = m[3] || w[++i] || ''
      if (dest && !/^&\d$/.test(dest) && !/^\/dev\/null$/i.test(dest) && !/^\$null$/i.test(dest) && m[1] !== '2') {
        scrive = dest
      }
      continue
    }
    if (/^\d?<{1,3}$/.test(x)) {
      i++ // < file, << EOF, <<< testo
      continue
    }
    if (/^\d?<{1,3}./.test(x)) continue // <file, <<EOF
    resto.push(x)
  }
  return { resto, scrive }
}

// ---------------------------------------------------------------------------
// Bash, zsh e PowerShell

/** Comandi che non dicono niente a chi guarda: si saltano. */
const DI_SERVIZIO = new Set([
  'cd', 'pushd', 'popd', 'echo', 'printf', 'true', 'false', 'set', 'export', 'unset', 'sleep', 'source', '.',
  'pwd', 'date', 'whoami', 'which', 'command', 'exit', 'wait', 'read', 'local', 'shift', 'test', '[', '[[',
  'write-host', 'write-output', 'set-location', 'sl', 'chdir', 'start-sleep', 'clear', 'cls', 'get-location',
  'out-null', 'select-object', 'format-table', 'format-list', 'out-string', 'sort', 'uniq',
  'cut', 'tr', 'xargs', 'jq', 'column', 'fold', 'nl', 'tee', 'base64', 'sort-object', 'where-object',
  'foreach-object', '%', '?',
])

/** Comandi che, dopo un |, filtrano o mostrano il risultato: non sono passi a sé. */
const FILTRI = new Set([
  'head', 'tail', 'grep', 'rg', 'sort', 'uniq', 'wc', 'cut', 'tr', 'awk', 'sed', 'jq', 'less', 'more', 'cat',
  'xargs', 'column', 'fold', 'nl', 'tee', 'base64', 'select-object', 'where-object', 'sort-object', 'format-table',
  'format-list', 'out-string', 'out-null', 'select-string', 'findstr', 'measure-object', 'foreach-object', '%', '?',
  'out-host', 'shasum', 'md5', 'od', 'hexdump', 'strings',
])

const SHELL = new Set(['sh', 'bash', 'zsh', 'dash', 'fish', 'iex', 'invoke-expression', 'pwsh', 'powershell', 'powershell.exe', 'cmd', 'cmd.exe'])

const T = {
  piu: p('e altri {n} passi', 'and {n} more steps'),
  unAltro: p('e un altro passo', 'and one more step'),
  poi: p(', poi ', ', then '),
  admin: p(', con i permessi di amministratore', ', with administrator rights'),
  servizio: p('Fa un piccolo passaggio di preparazione', 'Does a small setup step'),
  scaricaEsegue: p('Scarica un programma da internet e lo esegue subito', 'Downloads a program from the internet and runs it right away'),
  scrive: p('Scrive il file {f}', 'Writes the file {f}'),
  aggiunge: p('Aggiunge del testo al file {f}', 'Adds text to the file {f}'),
}

const fmt = (t: P, lang: Lang, v: Record<string, string | number> = {}) =>
  t[lang].replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ''))

/** Spiega un comando del Terminale (Bash, zsh) o di PowerShell. */
export function comando(cmd: string, lang: Lang): Spiegazione {
  const tutti = passi(cmd)
  const admin = tutti.some(x => /^(sudo|doas)$/i.test(x.parole[0] ?? '')) || /-Verb\s+RunAs\b/i.test(cmd)
  // scaricare e far partire subito: curl … | sh, iwr … | iex, bash <(curl …), iex (iwr …)
  const scaricaEsegue =
    /\b(curl|wget|iwr|irm|invoke-webrequest|invoke-restmethod)\b[^|;&]*\|\s*(sudo\s+)?(ba|z|da)?sh\b/i.test(cmd) ||
    /\b(curl|wget|iwr|irm|invoke-webrequest|invoke-restmethod)\b[^|;&]*\|\s*(iex|invoke-expression)\b/i.test(cmd) ||
    /\b(ba|z)?sh\s+<\(\s*(curl|wget)\b/i.test(cmd) ||
    /\b(iex|invoke-expression)\s*\(?\s*(\(?\s*new-object\s+net\.webclient\)?\.downloadstring|iwr|irm|invoke-webrequest|invoke-restmethod)\b/i.test(cmd)
  if (scaricaEsegue) {
    return { testo: T.scaricaEsegue[lang] + (admin ? T.admin[lang] : ''), attenzione: true }
  }
  const utili: Spiegazione[] = []
  for (const x of tutti) {
    const s = passo(x, lang)
    if (s) utili.push(s)
  }
  if (utili.length === 0) {
    return admin ? { testo: T.servizio[lang] + T.admin[lang], attenzione: true } : { testo: T.servizio[lang] }
  }
  // due passi uguali di fila («Cancella x, poi Cancella y») diventano uno
  const unici = utili.filter((s, i) => i === 0 || s.testo !== utili[i - 1]!.testo)
  const mostrati = unici.slice(0, 3)
  let testo = mostrati
    .map((s, i) => (i === 0 ? s.testo : s.testo.charAt(0).toLowerCase() + s.testo.slice(1)))
    .join(T.poi[lang])
  if (unici.length === 4) testo += ` (${T.unAltro[lang]})`
  else if (unici.length > 4) testo += ` (${fmt(T.piu, lang, { n: unici.length - 3 })})`
  if (admin) testo += T.admin[lang]
  return admin || unici.some(s => s.attenzione) ? { testo, attenzione: true } : { testo }
}

function passo(x: Passo, lang: Lang): Spiegazione | null {
  let w = [...x.parole]
  // VAR=valore comando, sudo, env, nohup, time…
  for (;;) {
    const a = w[0]
    if (a === undefined) return null
    if (/^[A-Za-z_][A-Za-z0-9_]*=/.test(a)) w.shift()
    else if (/^(sudo|doas|env|nohup|time|nice|exec|caffeinate|command|builtin|noglob|&|\.)$/i.test(a)) {
      w.shift()
      while (w[0]?.startsWith('-')) w.shift() // sudo -u utente, nice -n 10
      if (a === 'sudo' && w[0] && !w[0].startsWith('-') && /^-u$/.test(x.parole[1] ?? '')) w.shift()
    } else if (/^\$\w+\s*=/.test(a) || /^\$[\w:]+$/.test(a) && w[1] === '=') return null // $x = … in PowerShell
    else break
  }
  const { resto, scrive } = reindirizzamenti(w)
  w = resto
  const c0 = nome(w[0] ?? '').toLowerCase().replace(/\.exe$/, '')
  if (!c0) return null
  const aggiunge = /(^|\s)\d?>>/.test(x.testo)
  const scriveFile = scrive ? { testo: fmt(aggiunge ? T.aggiunge : T.scrive, lang, { f: nome(scrive) }) } : null
  // dopo un |, i filtri (head, grep, sort…) non sono passi a sé; tee file scrive il risultato
  if (x.tubo && FILTRI.has(c0)) {
    if (c0 === 'tee') {
      const f = argomenti(w)[0]
      return f ? { testo: fmt(T.scrive, lang, { f: nome(f) }) } : null
    }
    return scriveFile
  }
  // echo "…" > file scrive un file; da solo non dice niente
  if (DI_SERVIZIO.has(c0)) return scriveFile
  const s = regola(c0, w, x.testo, lang)
  if (!s) return scriveFile
  if (s && scrive && !s.attenzione && /^(Esegue|Runs)/.test(s.testo)) {
    return { testo: `${s.testo}${lang === 'it' ? ' e scrive il risultato in ' : ' and writes the result to '}${nome(scrive)}` }
  }
  return s
}

/** La parola dopo un'opzione (-Path x, /IM x); undefined se l'opzione non c'è. */
const dopo = (w: string[], re: RegExp): string | undefined => {
  const i = w.findIndex(a => re.test(a))
  return i >= 0 ? w[i + 1] : undefined
}

/** Argomenti veri (senza le opzioni: -r, --force, e /s /q di Windows). */
const argomenti = (w: string[]) => w.slice(1).filter(a => !/^-/.test(a) && a !== '--' && !/^\/[A-Za-z?]{1,2}$/.test(a))
/** Se c'è un'opzione: -r anche dentro -rf; --force, -Recurse e /s di Windows esatte. */
const ha = (w: string[], ...opz: string[]) =>
  w.some(a =>
    opz.some(o =>
      o.startsWith('--') || o.startsWith('/') || o.length > 2
        ? a.toLowerCase() === o.toLowerCase()
        : /^-[A-Za-z0-9]{1,4}$/.test(a) && a.includes(o.slice(1)), // -rf sì, -OutFile di PowerShell no
    ),
  )

/** «3 file nella cartella dist», «dist e tutto quello che contiene», «i file *.log». */
function cosa(arg: string[], lang: Lang, ricorsivo: boolean): string {
  const it = lang === 'it'
  if (arg.length === 0) return it ? 'dei file' : 'some files'
  if (arg.length === 1) {
    const a = arg[0]!
    const n = nome(a) || a
    if (/[*?]/.test(n)) {
      const dove = cartella(a)
      return it ? `i file ${n}${dove ? ` nella cartella ${dove}` : ''}` : `the files ${n}${dove ? ` in the ${dove} folder` : ''}`
    }
    if (ricorsivo) return it ? `${n} e tutto quello che contiene` : `${n} and everything in it`
    return n
  }
  const dove = arg.map(cartella)
  const stessa = dove[0] && dove.every(d => d === dove[0])
  if (stessa) return it ? `${arg.length} file nella cartella ${dove[0]}` : `${arg.length} files in the ${dove[0]} folder`
  return it ? `${arg.length} file o cartelle` : `${arg.length} files or folders`
}

const R = {
  cancella: p('Cancella {x}', 'Deletes {x}'),
  cestino: p('Sposta nel Cestino {x}', 'Moves {x} to the Trash'),
  sposta: p('Sposta o rinomina {x}', 'Moves or renames {x}'),
  copia: p('Copia {x}', 'Copies {x}'),
  copiaRemoto: p('Copia dei file su un altro computer ({h})', 'Copies files to another computer ({h})'),
  sincronizzaCancella: p('Copia {x} e cancella nella destinazione i file che non ci sono più', 'Copies {x} and deletes files at the destination that are gone from the source'),
  creaCartella: p('Crea la cartella {x}', 'Creates the folder {x}'),
  creaFile: p('Crea il file {x}', 'Creates the file {x}'),
  guarda: p('Guarda cosa c’è nella cartella{x}', 'Looks at what’s in the folder{x}'),
  guardaQui: p('Guarda cosa c’è in questa cartella', 'Looks at what’s in this folder'),
  legge: p('Legge il file {x}', 'Reads the file {x}'),
  leggeParte: p('Legge una parte del file {x}', 'Reads part of the file {x}'),
  modifica: p('Modifica il file {x}', 'Edits the file {x}'),
  cerca: p('Cerca il testo «{x}» nei file', 'Searches the files for “{x}”'),
  contaRighe: p('Conta le righe del file {x}', 'Counts the lines in the file {x}'),
  cercaFile: p('Cerca dei file{x}', 'Looks for files{x}'),
  cercaCancella: p('Cerca dei file e li cancella', 'Finds files and deletes them'),
  conta: p('Conta le righe o le parole di un file', 'Counts the lines or words in a file'),
  confronta: p('Confronta due file', 'Compares two files'),
  apre: p('Apre {x}', 'Opens {x}'),
  scarica: p('Scarica una pagina o un file da internet{x}', 'Downloads a page or a file from the internet{x}'),
  invia: p('Manda dei dati a un sito internet{x}', 'Sends data to a website{x}'),
  ssh: p('Si collega a un altro computer{x}', 'Connects to another computer{x}'),
  installaPacchetto: p('Installa il pacchetto {x} da internet', 'Installs the package {x} from the internet'),
  installaProgetto: p('Installa i pacchetti del progetto da internet', 'Installs the project’s packages from the internet'),
  disinstallaPacchetto: p('Toglie il pacchetto {x} dal progetto', 'Removes the package {x} from the project'),
  script: p('Avvia lo script «{x}» del progetto', 'Runs the project’s “{x}” script'),
  pubblicaPacchetto: p('Pubblica il pacchetto su internet, visibile a tutti', 'Publishes the package on the internet, for everyone to see'),
  gestorePacchetti: p('Usa il gestore di pacchetti del progetto ({x})', 'Uses the project’s package manager ({x})'),
  npx: p('Scarica ed esegue il programma {x}', 'Downloads and runs the program {x}'),
  installaProgramma: p('Installa {x} sul computer', 'Installs {x} on the computer'),
  disinstallaProgramma: p('Disinstalla {x} dal computer', 'Uninstalls {x} from the computer'),
  aggiornaProgrammi: p('Aggiorna i programmi installati con {x}', 'Updates the programs installed with {x}'),
  usaGestore: p('Usa {x} per i programmi installati', 'Uses {x} to manage installed programs'),
  eseguiFile: p('Esegue il programma {x}', 'Runs the program {x}'),
  eseguiAlVolo: p('Esegue un piccolo programma scritto al momento ({x})', 'Runs a small program written on the spot ({x})'),
  compila: p('Prepara (compila) il programma', 'Builds the program'),
  prove: p('Fa partire le prove automatiche', 'Runs the automatic tests'),
  permessi: p('Cambia i permessi di {x}', 'Changes the permissions of {x}'),
  proprietario: p('Cambia il proprietario di {x}', 'Changes the owner of {x}'),
  chiude: p('Chiude un programma in esecuzione{x}', 'Closes a running program{x}'),
  processi: p('Guarda i programmi in esecuzione', 'Looks at the running programs'),
  osascript: p('Comanda un’altra app del computer', 'Controls another app on the computer'),
  archivia: p('Crea un archivio compresso', 'Creates a compressed archive'),
  estrae: p('Estrae un archivio compresso', 'Extracts a compressed archive'),
  impronta: p('Calcola l’impronta di un file per controllarlo', 'Computes a file’s fingerprint to check it'),
  defaultsScrive: p('Cambia un’impostazione del Mac', 'Changes a Mac setting'),
  defaultsCancella: p('Cancella un’impostazione del Mac', 'Deletes a Mac setting'),
  defaultsLegge: p('Legge un’impostazione del Mac', 'Reads a Mac setting'),
  claude: p('Usa Claude Code dal Terminale', 'Uses Claude Code from the Terminal'),
  collegamento: p('Crea un collegamento a {x}', 'Creates a link to {x}'),
  servizioAvvio: p('Cambia i programmi che partono da soli', 'Changes the programs that start by themselves'),
  servizioGuarda: p('Guarda i programmi che partono da soli', 'Looks at the programs that start by themselves'),
  crontab: p('Cambia le attività programmate del computer', 'Changes the computer’s scheduled tasks'),
  crontabGuarda: p('Guarda le attività programmate del computer', 'Looks at the computer’s scheduled tasks'),
  disco: p('Lavora sui dischi del computer', 'Works on the computer’s disks'),
  discoCancella: p('Cancella e riformatta un disco', 'Erases and reformats a disk'),
  dd: p('Scrive direttamente su un disco o un file, byte per byte', 'Writes directly to a disk or file, byte by byte'),
  portachiavi: p('Legge il Portachiavi (password e chiavi salvate)', 'Reads the Keychain (saved passwords and keys)'),
  portachiaviCambia: p('Cambia il Portachiavi (password e chiavi salvate)', 'Changes the Keychain (saved passwords and keys)'),
  firma: p('Firma l’app con il certificato dello sviluppatore', 'Signs the app with the developer certificate'),
  notarizza: p('Manda l’app ad Apple per il controllo (notarizzazione)', 'Sends the app to Apple for checking (notarization)'),
  appunti: p('Usa gli appunti (copia e incolla)', 'Uses the clipboard (copy and paste)'),
  spotlight: p('Cerca nel computer con Spotlight', 'Searches the computer with Spotlight'),
  docker: p('Usa Docker ({x})', 'Uses Docker ({x})'),
  dockerCancella: p('Cancella contenitori o immagini di Docker', 'Deletes Docker containers or images'),
  database: p('Lavora su un database ({x})', 'Works on a database ({x})'),
  databaseCancella: p('Cancella un database', 'Deletes a database'),
  pubblicaSito: p('Pubblica il sito online ({x})', 'Publishes the site online ({x})'),
  reg: p('Cambia il registro di Windows (le impostazioni del sistema)', 'Changes the Windows Registry (system settings)'),
  regCancella: p('Cancella una voce del registro di Windows', 'Deletes a Windows Registry entry'),
  regLegge: p('Legge il registro di Windows', 'Reads the Windows Registry'),
  criteri: p('Cambia le regole di sicurezza degli script di PowerShell', 'Changes PowerShell’s script security rules'),
  impostazioneWin: p('Cambia un’impostazione di Windows', 'Changes a Windows setting'),
  avvia: p('Avvia {x}', 'Starts {x}'),
  utente: p('Cambia gli utenti o le password del computer', 'Changes the computer’s users or passwords'),
  spegne: p('Spegne o riavvia il computer', 'Shuts down or restarts the computer'),
  comando: p('Esegue il comando «{x}»', 'Runs the “{x}” command'),
}

const r = (t: P, lang: Lang, x = '', attenzione = false): Spiegazione => ({
  testo: fmt(t, lang, { x }),
  ...(attenzione ? { attenzione } : {}),
})

function regola(c: string, w: string[], testo: string, lang: Lang): Spiegazione | null {
  const arg = argomenti(w)
  const primo = arg[0] ? nome(arg[0]) : ''
  const sub = (arg[0] ?? '').toLowerCase()
  const it = lang === 'it'
  switch (c) {
    // --- file e cartelle
    case 'rm':
    case 'unlink':
    case 'shred':
    case 'srm':
      return r(R.cancella, lang, cosa(arg, lang, ha(w, '-r', '-R', '--recursive')), true)
    case 'rmdir':
    case 'rd':
      return r(R.cancella, lang, cosa(arg, lang, ha(w, '/s', '-s')), true)
    case 'del':
    case 'erase':
    case 'remove-item':
    case 'ri':
      return r(R.cancella, lang, cosa(arg.filter(a => !/^\//.test(a) || a.includes('.')), lang, ha(w, '-recurse', '/s')), true)
    case 'trash':
      return r(R.cestino, lang, cosa(arg, lang, false))
    case 'mv':
    case 'move':
    case 'move-item':
    case 'mi':
    case 'ren':
    case 'rename':
    case 'rename-item':
    case 'rni':
      return r(R.sposta, lang, primo || (it ? 'dei file' : 'some files'))
    case 'cp':
    case 'ditto':
    case 'copy':
    case 'copy-item':
    case 'cpi':
    case 'xcopy':
    case 'robocopy':
      if (c === 'robocopy' && ha(w, '/mir', '/purge')) return r(R.sincronizzaCancella, lang, primo, true)
      return r(R.copia, lang, cosa(arg.slice(0, -1).length ? arg.slice(0, -1) : arg, lang, ha(w, '-r', '-R', '-recurse', '/s', '/e')))
    case 'rsync': {
      const remoto = arg.find(a => /^[^/\s]+:/.test(a) && !/^[A-Za-z]:\\/.test(a))
      if (ha(w, '--delete', '--delete-after', '--delete-before', '--delete-during'))
        return r(R.sincronizzaCancella, lang, primo, true)
      if (remoto) return { testo: fmt(R.copiaRemoto, lang, { h: remoto.split(':')[0]!.replace(/^.*@/, '') }), attenzione: true }
      return r(R.copia, lang, cosa(arg.slice(0, -1).length ? arg.slice(0, -1) : arg, lang, false))
    }
    case 'scp':
    case 'sftp': {
      const remoto = arg.find(a => /^[^/\s]+:/.test(a)) ?? arg[0] ?? ''
      return { testo: fmt(R.copiaRemoto, lang, { h: remoto.split(':')[0]!.replace(/^.*@/, '') }), attenzione: true }
    }
    case 'mkdir':
    case 'md':
      return r(R.creaCartella, lang, arg.length > 1 ? (it ? `${arg.length} cartelle` : `${arg.length} folders`) : primo)
    case 'new-item':
    case 'ni': {
      const tipo = (dopo(w, /^-(itemtype|type)$/i) ?? '').toLowerCase()
      const n = nome(dopo(w, /^-path$/i) ?? arg[0] ?? '')
      return r(tipo === 'directory' ? R.creaCartella : R.creaFile, lang, n)
    }
    case 'touch':
      return r(R.creaFile, lang, arg.length > 1 ? (it ? `${arg.length} file` : `${arg.length} files`) : primo)
    case 'ln':
    case 'mklink':
      return r(R.collegamento, lang, primo)
    case 'ls':
    case 'dir':
    case 'gci':
    case 'get-childitem':
    case 'tree':
    case 'eza':
    case 'exa':
      return primo && !/^[.]\/?$/.test(primo) ? r(R.guarda, lang, ` ${primo}`) : r(R.guardaQui, lang)
    case 'cat':
    case 'bat':
    case 'less':
    case 'more':
    case 'type':
    case 'gc':
    case 'get-content':
    case 'nano':
    case 'vim':
    case 'vi':
      if (arg.length === 0) return null
      return r(R.legge, lang, arg.length > 1 ? (it ? `${primo} e altri ${arg.length - 1}` : `${primo} and ${arg.length - 1} more`) : primo)
    case 'head':
    case 'tail':
      return arg.length ? r(R.leggeParte, lang, nome(arg[arg.length - 1])) : null
    case 'sed':
    case 'perl': {
      if (ha(w, '-i') || w.some(a => /^-i/.test(a) || a === '-pi'))
        return r(R.modifica, lang, nome(arg[arg.length - 1]))
      if (c === 'perl') return r(R.eseguiAlVolo, lang, 'Perl')
      return arg.length > 1 ? r(R.leggeParte, lang, nome(arg[arg.length - 1])) : null
    }
    case 'awk':
      return arg.length > 1 ? r(R.leggeParte, lang, nome(arg[arg.length - 1])) : null
    case 'set-content':
    case 'sc':
    case 'out-file':
    case 'add-content':
    case 'ac': {
      const n = nome(dopo(w, /^-(path|filepath)$/i) ?? arg[0] ?? '')
      return { testo: fmt(/add/.test(c) || c === 'ac' ? T.aggiunge : T.scrive, lang, { f: n }) }
    }
    case 'grep':
    case 'egrep':
    case 'rg':
    case 'ag':
    case 'ack':
    case 'ugrep':
    case 'select-string':
    case 'sls':
    case 'findstr': {
      const pat = dopo(w, /^-(pattern|e)$/i) ?? arg[0] ?? ''
      // grep -c "" file: il testo vuoto trova ogni riga, quindi le conta
      if (pat === '') return r(ha(w, '-c', '--count') ? R.contaRighe : R.legge, lang, nome(arg[1] ?? ''))
      return r(R.cerca, lang, corto(pat, 30))
    }
    case 'find':
    case 'fd':
    case 'mdfind':
    case 'locate': {
      if (ha(w, '-delete') || (w.includes('-exec') && /-exec\s+rm\b/.test(testo))) return r(R.cercaCancella, lang, '', true)
      if (c === 'mdfind') return r(R.spotlight, lang)
      const dove = primo && !/^[.]\/?$/.test(primo) ? (it ? ` nella cartella ${primo}` : ` in the ${primo} folder`) : ''
      return r(R.cercaFile, lang, dove)
    }
    case 'wc':
    case 'measure-object':
      return r(R.conta, lang)
    case 'diff':
    case 'cmp':
    case 'compare-object':
    case 'fc':
      return r(R.confronta, lang)
    case 'open':
    case 'xdg-open':
    case 'start':
    case 'start-process':
    case 'saps':
    case 'invoke-item':
    case 'ii': {
      if (c === 'start-process' || c === 'saps' || c === 'start') {
        return r(R.avvia, lang, primo || (it ? 'un programma' : 'a program'))
      }
      if (w.includes('-a')) return r(R.apre, lang, nome(w[w.indexOf('-a') + 1]))
      const u = arg.find(a => /^https?:/.test(a))
      return r(R.apre, lang, u ? dominio(u) : primo || (it ? 'un file' : 'a file'))
    }
    // --- internet
    case 'curl':
    case 'wget':
    case 'http':
    case 'iwr':
    case 'irm':
    case 'invoke-webrequest':
    case 'invoke-restmethod': {
      const d = conDominio(testo)
      const invia =
        ha(w, '-d', '--data', '--data-raw', '--data-binary', '-F', '--form', '-T', '--upload-file', '-body', '-infile') ||
        /(-X|--request|-method)\s+['"]?(POST|PUT|PATCH|DELETE)\b/i.test(testo)
      return r(invia ? R.invia : R.scarica, lang, d)
    }
    case 'ssh':
    case 'mosh':
    case 'telnet':
    case 'enter-pssession':
    case 'invoke-command': {
      const h = arg.find(a => !a.includes('=')) ?? ''
      return r(R.ssh, lang, h ? ` (${h.replace(/^.*@/, '')})` : '', true)
    }
    // --- programmi e pacchetti
    case 'npm':
    case 'pnpm':
    case 'yarn':
    case 'bun':
    case 'deno': {
      const pk = arg[1]
      if (/^(install|i|add|ci)$/.test(sub)) return pk ? r(R.installaPacchetto, lang, pk) : r(R.installaProgetto, lang)
      if (/^(uninstall|remove|rm|un)$/.test(sub)) return r(R.disinstallaPacchetto, lang, pk ?? '')
      if (sub === 'publish') return r(R.pubblicaPacchetto, lang, '', true)
      if (sub === 'run' || sub === 'run-script') return r(R.script, lang, pk ?? '')
      if (/^(test|t)$/.test(sub)) return r(R.prove, lang)
      if (/^(start|build|dev|lint|preview|serve|format)$/.test(sub)) return r(R.script, lang, sub)
      if (sub === 'x' || sub === 'dlx' || sub === 'exec') return r(R.npx, lang, pk ?? '')
      if (c === 'yarn' && !sub) return r(R.installaProgetto, lang)
      return r(R.gestorePacchetti, lang, `${c} ${sub}`.trim())
    }
    case 'npx':
    case 'bunx':
    case 'pnpx':
    case 'uvx':
      return r(R.npx, lang, primo)
    case 'pip':
    case 'pip3':
    case 'pipx':
    case 'uv':
    case 'poetry':
    case 'brew':
    case 'port':
    case 'apt':
    case 'apt-get':
    case 'dnf':
    case 'yum':
    case 'pacman':
    case 'snap':
    case 'winget':
    case 'choco':
    case 'scoop':
    case 'gem':
    case 'cargo':
    case 'go':
    case 'install-module':
    case 'install-package': {
      if (c === 'install-module' || c === 'install-package') return r(R.installaProgramma, lang, primo)
      const pk = arg.slice(1).filter(a => !/^(install|add|pip|-)/.test(a))[0] ?? ''
      if (c === 'pacman' && ha(w, '-S')) return r(R.installaProgramma, lang, primo)
      if (c === 'cargo' && /^(build|run)$/.test(sub)) return r(sub === 'build' ? R.compila : R.eseguiFile, lang, '')
      if (c === 'go' && /^(build|run|test)$/.test(sub)) return r(sub === 'test' ? R.prove : sub === 'build' ? R.compila : R.eseguiAlVolo, lang, 'Go')
      if (c === 'uv' && sub === 'run') return r(R.eseguiFile, lang, nome(arg[1]))
      if (c === 'uv' && sub === 'pip' && arg[1] === 'install') return r(R.installaProgramma, lang, arg[2] ?? 'Python')
      if (/^(install|add|get|i)$/.test(sub)) return r(R.installaProgramma, lang, pk || (it ? 'dei programmi' : 'some programs'))
      if (/^(uninstall|remove|rm|purge)$/.test(sub)) return r(R.disinstallaProgramma, lang, pk, true)
      if (/^(upgrade|update)$/.test(sub)) return r(R.aggiornaProgrammi, lang, c)
      return r(R.usaGestore, lang, c)
    }
    case 'python':
    case 'python3':
    case 'py':
    case 'node':
    case 'php':
    case 'ruby':
    case 'swift':
    case 'tsx':
    case 'ts-node':
    case 'java':
    case 'osascript':
    case 'bash':
    case 'sh':
    case 'zsh':
    case 'pwsh':
    case 'powershell':
    case 'cmd': {
      if (c === 'osascript') return r(R.osascript, lang)
      if (/^(cmd|pwsh|powershell)$/.test(c)) {
        const i = w.findIndex(a => /^(\/c|\/k|-c|-command)$/i.test(a))
        if (i >= 0 && w[i + 1]) return comando(w.slice(i + 1).join(' '), lang)
        const f = w.findIndex(a => /^-file$/i.test(a))
        if (f >= 0 && w[f + 1]) return r(R.eseguiFile, lang, nome(w[f + 1]))
      }
      if ((c === 'bash' || c === 'sh' || c === 'zsh') && w.includes('-c') && w[w.indexOf('-c') + 1]) {
        return comando(w[w.indexOf('-c') + 1]!, lang)
      }
      if (c === 'python' || c === 'python3' || c === 'py') {
        const m = w.indexOf('-m')
        if (m >= 0 && w[m + 1]) {
          const mod = w[m + 1]!
          if (mod === 'pip') return regola('pip', ['pip', ...w.slice(m + 2)], testo, lang)
          if (mod === 'pytest' || mod === 'unittest') return r(R.prove, lang)
          if (mod === 'http.server') return r(R.avvia, lang, it ? 'un piccolo server web su questo computer' : 'a small web server on this computer')
          return r(R.eseguiFile, lang, mod)
        }
      }
      if (c === 'swift' && /^(build|test|run)$/.test(sub)) return r(sub === 'test' ? R.prove : sub === 'build' ? R.compila : R.eseguiFile, lang, '')
      const f = arg.find(a => /\.\w{1,5}$/.test(a) && !/^-/.test(a))
      if (f && arg[0] === f) return r(R.eseguiFile, lang, nome(f))
      const linguaggio: Record<string, string> = {
        python: 'Python', python3: 'Python', py: 'Python', node: 'JavaScript', php: 'PHP', ruby: 'Ruby',
        swift: 'Swift', tsx: 'TypeScript', 'ts-node': 'TypeScript', java: 'Java', bash: 'Bash', sh: 'shell', zsh: 'zsh',
        pwsh: 'PowerShell', powershell: 'PowerShell', cmd: 'cmd',
      }
      return r(R.eseguiAlVolo, lang, linguaggio[c] ?? c)
    }
    case 'make':
    case 'cmake':
    case 'xcodebuild':
    case 'swiftc':
    case 'gcc':
    case 'clang':
    case 'tsc':
    case 'msbuild':
    case 'dotnet':
    case 'gradle':
    case 'mvn':
      if (c === 'dotnet' && sub === 'test') return r(R.prove, lang)
      if (c === 'xcodebuild' && w.includes('test')) return r(R.prove, lang)
      return r(R.compila, lang)
    case 'pytest':
    case 'jest':
    case 'vitest':
    case 'phpunit':
    case 'playwright':
      return r(R.prove, lang)
    // --- git e GitHub
    case 'git':
      return git(w, lang)
    case 'gh':
      return gh(w, lang)
    // --- sistema
    case 'chmod':
    case 'icacls':
    case 'attrib':
    case 'chflags':
    case 'xattr':
      return r(R.permessi, lang, nome(arg[arg.length - 1]), /777|-R\b/.test(testo) && c === 'chmod')
    case 'chown':
    case 'chgrp':
    case 'takeown':
      return r(R.proprietario, lang, nome(arg[arg.length - 1]), true)
    case 'kill':
    case 'pkill':
    case 'killall':
    case 'taskkill':
    case 'stop-process':
    case 'spps': {
      const n = c === 'kill' ? '' : (dopo(w, /^(-name|\/im)$/i) ?? primo)
      return r(R.chiude, lang, n && !/^\d+$/.test(n) ? ` (${nome(n)})` : '', true)
    }
    case 'ps':
    case 'top':
    case 'htop':
    case 'lsof':
    case 'tasklist':
    case 'get-process':
    case 'gps':
      return r(R.processi, lang)
    case 'zip':
    case 'tar':
    case 'gzip':
    case '7z':
    case 'compress-archive':
      if (c === 'tar' && w.some(a => /^-?[a-z]*x/.test(a) && !/^--/.test(a))) return r(R.estrae, lang)
      if (c === '7z' && sub === 'x') return r(R.estrae, lang)
      return r(R.archivia, lang)
    case 'unzip':
    case 'gunzip':
    case 'expand-archive':
      return r(R.estrae, lang)
    case 'shasum':
    case 'sha256sum':
    case 'md5':
    case 'md5sum':
    case 'get-filehash':
    case 'certutil':
      return r(R.impronta, lang)
    case 'defaults': {
      if (sub === 'write') return r(R.defaultsScrive, lang, '', true)
      if (sub === 'delete') return r(R.defaultsCancella, lang, '', true)
      return r(R.defaultsLegge, lang)
    }
    case 'launchctl':
    case 'systemctl':
    case 'sc.exe':
    case 'set-service':
    case 'new-service':
      return /^(list|print|status|query|is-active)$/.test(sub) ? r(R.servizioGuarda, lang) : r(R.servizioAvvio, lang, '', true)
    case 'crontab':
    case 'schtasks':
    case 'register-scheduledtask':
      return ha(w, '-l', '/query') ? r(R.crontabGuarda, lang) : r(R.crontab, lang, '', true)
    case 'diskutil':
    case 'mount':
    case 'umount':
    case 'hdiutil':
    case 'format':
    case 'diskpart':
    case 'mkfs':
      if (/erase|format|partition|zero/i.test(sub) || c === 'format' || c === 'diskpart' || c === 'mkfs')
        return r(R.discoCancella, lang, '', true)
      return r(R.disco, lang)
    case 'dd':
      return r(R.dd, lang, '', true)
    case 'security':
      if (/^(find|dump|show)/.test(sub)) return r(R.portachiavi, lang, '', true)
      return r(R.portachiaviCambia, lang, '', true)
    case 'codesign':
      return r(R.firma, lang)
    case 'xcrun':
      if (arg[0] === 'notarytool') return r(R.notarizza, lang)
      if (arg[0] === 'stapler') return r(R.notarizza, lang)
      return r(R.compila, lang)
    case 'pbcopy':
    case 'pbpaste':
    case 'clip':
    case 'set-clipboard':
    case 'get-clipboard':
      return r(R.appunti, lang)
    case 'claude':
      return r(R.claude, lang)
    case 'docker':
    case 'podman': {
      if (/^(rm|rmi|prune)$/.test(sub) || (arg[1] && /prune|rm/.test(arg[1]))) return r(R.dockerCancella, lang, '', true)
      return r(R.docker, lang, arg.slice(0, 2).join(' '))
    }
    case 'sqlite3':
    case 'mysql':
    case 'psql':
    case 'mongosh':
    case 'redis-cli':
      if (/\bdrop\s+(database|table)\b/i.test(testo)) return r(R.databaseCancella, lang, '', true)
      return r(R.database, lang, c)
    case 'dropdb':
      return r(R.databaseCancella, lang, '', true)
    case 'vercel':
    case 'netlify':
    case 'firebase':
    case 'wrangler':
    case 'surge':
    case 'fly':
    case 'flyctl':
    case 'heroku':
      if (/deploy|publish|--prod/.test(testo) || (c === 'vercel' && !sub) || c === 'surge')
        return r(R.pubblicaSito, lang, c, true)
      return r(R.usaGestore, lang, c)
    case 'reg':
      if (sub === 'query') return r(R.regLegge, lang)
      if (sub === 'delete') return r(R.regCancella, lang, '', true)
      return r(R.reg, lang, '', true)
    case 'set-itemproperty':
    case 'sp':
    case 'new-itemproperty':
    case 'remove-itemproperty':
      if (/\b(HKLM|HKCU|HKEY_|Registry::)/i.test(testo)) return r(R.reg, lang, '', true)
      return r(R.impostazioneWin, lang, '', true)
    case 'set-executionpolicy':
      return r(R.criteri, lang, '', true)
    case 'net':
    case 'net.exe':
    case 'passwd':
    case 'dscl':
    case 'sysadminctl':
    case 'useradd':
    case 'usermod':
    case 'new-localuser':
      return r(R.utente, lang, '', true)
    case 'shutdown':
    case 'reboot':
    case 'halt':
    case 'restart-computer':
    case 'stop-computer':
      return r(R.spegne, lang, '', true)
    default:
      return r(R.comando, lang, corto(w[0] ?? c, 30))
  }
}

const G = {
  guarda: p('Guarda le modifiche nella cronologia del progetto', 'Looks at the changes in the project’s history'),
  prepara: p('Prepara i file per il salvataggio nella cronologia', 'Gets the files ready to be saved in the history'),
  salva: p('Salva le modifiche nella cronologia del progetto', 'Saves the changes in the project’s history'),
  pubblica: p('Pubblica le modifiche online{x}', 'Publishes the changes online{x}'),
  pubblicaForza: p('Pubblica le modifiche online sovrascrivendo quelle che ci sono già{x}', 'Publishes the changes online, overwriting what’s already there{x}'),
  scarica: p('Scarica le ultime modifiche da online', 'Downloads the latest changes from online'),
  clona: p('Scarica un progetto intero da internet{x}', 'Downloads a whole project from the internet{x}'),
  passa: p('Passa a un’altra versione del progetto ({x})', 'Switches to another version of the project ({x})'),
  annullaFile: p('Annulla le modifiche non salvate di {x}', 'Throws away the unsaved changes to {x}'),
  nuovoRamo: p('Crea un ramo nuovo del progetto ({x})', 'Creates a new branch of the project ({x})'),
  rami: p('Guarda i rami del progetto', 'Looks at the project’s branches'),
  cancellaRamo: p('Cancella il ramo {x}', 'Deletes the branch {x}'),
  unisce: p('Unisce un altro ramo a questo ({x})', 'Merges another branch into this one ({x})'),
  riscrive: p('Riscrive la cronologia del progetto (rebase)', 'Rewrites the project’s history (rebase)'),
  mette: p('Mette da parte le modifiche per un momento', 'Puts the changes aside for a moment'),
  riprende: p('Riprende le modifiche messe da parte', 'Brings back the changes put aside'),
  reset: p('Riporta il progetto a una versione precedente', 'Takes the project back to an earlier version'),
  resetDuro: p('Riporta il progetto a una versione precedente e butta le modifiche non salvate', 'Takes the project back to an earlier version and throws away unsaved changes'),
  pulisce: p('Cancella i file che non sono nella cronologia', 'Deletes the files that aren’t in the history'),
  etichetta: p('Mette un’etichetta di versione ({x})', 'Adds a version tag ({x})'),
  annullaCommit: p('Annulla un salvataggio con uno nuovo (revert)', 'Undoes a save with a new one (revert)'),
  remoto: p('Cambia o guarda dove il progetto è pubblicato online', 'Changes or checks where the project is published online'),
  init: p('Crea la cronologia di un progetto nuovo', 'Starts the history of a new project'),
  rimuove: p('Toglie {x} dal progetto e lo cancella', 'Removes {x} from the project and deletes it'),
  sposta: p('Sposta o rinomina {x} nel progetto', 'Moves or renames {x} in the project'),
  altro: p('Usa la cronologia del progetto (git {x})', 'Uses the project’s history (git {x})'),
}

function git(w: string[], lang: Lang): Spiegazione {
  // git -C cartella comando …
  let i = 1
  while (w[i]?.startsWith('-')) i += /^-(C|c)$/.test(w[i]!) ? 2 : 1
  const sub = (w[i] ?? '').toLowerCase()
  const resto = w.slice(i + 1)
  const arg = resto.filter(a => !a.startsWith('-'))
  const it = lang === 'it'
  switch (sub) {
    case 'status':
    case 'diff':
    case 'log':
    case 'show':
    case 'blame':
    case 'shortlog':
    case 'reflog':
    case 'ls-files':
    case 'rev-parse':
    case 'describe':
      return r(G.guarda, lang)
    case 'add':
      return r(G.prepara, lang)
    case 'commit':
      return r(G.salva, lang)
    case 'push': {
      const dove = arg[0] && arg[0] !== 'origin' ? ` (${arg[0]})` : ''
      const forza = resto.some(a => /^(-f|--force|--force-with-lease)/.test(a) || a.startsWith('+'))
      if (resto.includes('--delete') || resto.includes('-d')) return r(G.cancellaRamo, lang, it ? `${arg[1] ?? ''} anche online` : `${arg[1] ?? ''} online too`, true)
      return r(forza ? G.pubblicaForza : G.pubblica, lang, dove || (it ? ' (GitHub o simile)' : ' (GitHub or similar)'), true)
    }
    case 'pull':
    case 'fetch':
      return r(G.scarica, lang)
    case 'clone':
      return r(G.clona, lang, arg[0] ? ` (${nome(arg[0]).replace(/\.git$/, '')})` : '')
    case 'checkout':
    case 'switch': {
      if (resto.includes('--') || resto.some(a => a === '.')) return r(G.annullaFile, lang, arg.length === 1 && arg[0] !== '.' ? nome(arg[0]) : it ? 'tutti i file' : 'all the files', true)
      if (resto.includes('-b') || resto.includes('-c')) return r(G.nuovoRamo, lang, arg[0] ?? '')
      return r(G.passa, lang, arg[0] ?? '')
    }
    case 'restore':
      return r(G.annullaFile, lang, arg.length === 1 && arg[0] !== '.' ? nome(arg[0]) : it ? 'tutti i file' : 'all the files', !resto.includes('--staged'))
    case 'branch':
      if (resto.some(a => /^(-d|-D|--delete)$/.test(a))) return r(G.cancellaRamo, lang, arg[0] ?? '', true)
      return arg.length ? r(G.nuovoRamo, lang, arg[0]!) : r(G.rami, lang)
    case 'merge':
      return r(G.unisce, lang, arg[0] ?? '')
    case 'rebase':
      return r(G.riscrive, lang, '', true)
    case 'stash':
      return /^(pop|apply)$/.test(arg[0] ?? '') ? r(G.riprende, lang) : r(G.mette, lang, '', /^(drop|clear)$/.test(arg[0] ?? ''))
    case 'reset':
      return resto.includes('--hard') ? r(G.resetDuro, lang, '', true) : r(G.reset, lang, '', true)
    case 'clean':
      return r(G.pulisce, lang, '', true)
    case 'tag':
      return r(G.etichetta, lang, arg[0] ?? '')
    case 'revert':
      return r(G.annullaCommit, lang)
    case 'remote':
      return r(G.remoto, lang)
    case 'init':
      return r(G.init, lang)
    case 'rm':
      return r(G.rimuove, lang, nome(arg[0]), !resto.includes('--cached'))
    case 'mv':
      return r(G.sposta, lang, nome(arg[0]))
    default:
      return r(G.altro, lang, sub)
  }
}

const H = {
  prCrea: p('Propone le modifiche su GitHub (pull request)', 'Proposes the changes on GitHub (pull request)'),
  prUnisce: p('Unisce una proposta di modifiche su GitHub (merge)', 'Merges a proposal of changes on GitHub'),
  prGuarda: p('Guarda le proposte di modifiche su GitHub', 'Looks at the change proposals on GitHub'),
  repoCrea: p('Crea un progetto nuovo su GitHub', 'Creates a new project on GitHub'),
  repoCancella: p('Cancella un progetto su GitHub', 'Deletes a project on GitHub'),
  release: p('Pubblica una versione nuova su GitHub', 'Publishes a new release on GitHub'),
  issue: p('Scrive una segnalazione su GitHub', 'Writes an issue on GitHub'),
  guarda: p('Guarda il progetto su GitHub ({x})', 'Looks at the project on GitHub ({x})'),
  api: p('Usa GitHub direttamente (API)', 'Uses GitHub directly (API)'),
  apiScrive: p('Cambia qualcosa su GitHub direttamente (API)', 'Changes something on GitHub directly (API)'),
}

function gh(w: string[], lang: Lang): Spiegazione {
  const arg = w.slice(1).filter(a => !a.startsWith('-'))
  const [a, b] = [arg[0] ?? '', arg[1] ?? '']
  const testo = w.join(' ')
  if (a === 'pr' && b === 'create') return r(H.prCrea, lang, '', true)
  if (a === 'pr' && b === 'merge') return r(H.prUnisce, lang, '', true)
  if (a === 'pr' && (b === 'close' || b === 'comment' || b === 'review' || b === 'edit')) return r(H.prCrea, lang, '', true)
  if (a === 'pr') return r(H.prGuarda, lang)
  if (a === 'repo' && b === 'create') return r(H.repoCrea, lang, '', true)
  if (a === 'repo' && (b === 'delete' || b === 'archive')) return r(H.repoCancella, lang, '', true)
  if (a === 'release' && /^(create|upload|edit|delete)$/.test(b)) return r(H.release, lang, '', true)
  if (a === 'issue' && /^(create|comment|close|edit)$/.test(b)) return r(H.issue, lang, '', true)
  if (a === 'api') {
    const scrive = /(-X|--method)\s+(POST|PUT|PATCH|DELETE)/i.test(testo) || /\s-(f|F)\s/.test(testo) || /--(field|raw-field|input)\b/.test(testo)
    return scrive ? r(H.apiScrive, lang, '', true) : r(H.api, lang)
  }
  return r(H.guarda, lang, `${a} ${b}`.trim())
}

// ---------------------------------------------------------------------------
// Gli altri strumenti dell'AI. Read, Write, Edit, MultiEdit e Glob non hanno riga:
// l'app scrive già «Letto», «Creato», «Modificato».

export const SENZA_RIGA = new Set(['Read', 'Write', 'Edit', 'MultiEdit', 'Glob', 'TodoWrite', 'AskUserQuestion', 'ExitPlanMode', 'EnterPlanMode'])

const S = {
  quaderno: p('Modifica il quaderno {x}', 'Edits the notebook {x}'),
  cerca: p('Cerca il testo «{x}» nei file', 'Searches the files for “{x}”'),
  pagina: p('Legge una pagina di internet{x}', 'Reads a web page{x}'),
  web: p('Cerca su internet: «{x}»', 'Searches the internet: “{x}”'),
  aiutante: p('Affida un pezzo del lavoro a un aiutante', 'Hands part of the work to a helper'),
  abilita: p('Usa l’abilità «{x}»', 'Uses the “{x}” skill'),
  strumento: p('Prepara uno strumento che le serve', 'Gets a tool it needs ready'),
  mcp: p('Usa {s}: {x}', 'Uses {s}: {x}'),
  esterno: p('un collegamento esterno', 'an external connection'),
}

/** La riga per un'azione dell'AI, o null se non serve. */
export function spiega(tool: string, input: unknown, lang: Lang): Spiegazione | null {
  const i = (input ?? {}) as Record<string, unknown>
  if (SENZA_RIGA.has(tool)) return null
  switch (tool) {
    case 'Bash':
    case 'PowerShell':
      return comando(String(i.command ?? ''), lang)
    case 'NotebookEdit':
      return r(S.quaderno, lang, nome(i.notebook_path))
    case 'Grep':
      return r(S.cerca, lang, corto(String(i.pattern ?? ''), 30))
    case 'WebFetch':
      return r(S.pagina, lang, conDominio(String(i.url ?? '')))
    case 'WebSearch':
      return r(S.web, lang, corto(String(i.query ?? ''), 50))
    case 'Agent':
    case 'Task':
      return r(S.aiutante, lang)
    case 'Skill':
      return r(S.abilita, lang, String(i.skill ?? ''))
    case 'ToolSearch':
      return r(S.strumento, lang)
    default:
      if (tool.startsWith('mcp__')) {
        const [, server = '', azione = ''] = tool.split('__')
        const s = /^[0-9a-f-]{20,}$/.test(server) ? S.esterno[lang] : server.replace(/[-_]/g, ' ')
        return { testo: fmt(S.mcp, lang, { s, x: azione.replace(/_/g, ' ') }) }
      }
      return null
  }
}

/** Il testo che si vede sotto l'azione. */
export function riga(s: Spiegazione, lang: Lang): string {
  if (s.attenzione) return `⚠ ${lang === 'it' ? 'Attenzione' : 'Warning'}: ${s.testo}`
  return `↳ ${s.testo}`
}
