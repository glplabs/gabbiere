import { expect, test } from 'claude-code/testing'

import { comando, spiega } from './spiega'

// Le frasi: un comando → la riga che si vede sotto. Attenzione = inizia con «⚠ Attenzione:».
const it = (cmd: string) => comando(cmd, 'it')
const en = (cmd: string) => comando(cmd, 'en')

test('file e cartelle (IT)', () => {
  expect(it('rm -rf dist')).toEqual({ testo: 'Cancella dist e tutto quello che contiene', attenzione: true })
  expect(it('rm dist/a.js dist/b.js dist/c.js')).toEqual({ testo: 'Cancella 3 file nella cartella dist', attenzione: true })
  expect(it('rm *.log')).toEqual({ testo: 'Cancella i file *.log', attenzione: true })
  expect(it('rm "il mio file.txt"').testo).toBe('Cancella il mio file.txt')
  expect(it('trash vecchio.html')).toEqual({ testo: 'Sposta nel Cestino vecchio.html' })
  expect(it('mkdir -p sito/immagini').testo).toBe('Crea la cartella immagini')
  expect(it('cp -R sito /tmp/copia').testo).toBe('Copia sito e tutto quello che contiene')
  expect(it('mv bozza.md finale.md').testo).toBe('Sposta o rinomina bozza.md')
  expect(it('ls -la ~/Desktop').testo).toBe('Guarda cosa c’è nella cartella Desktop')
  expect(it('ls').testo).toBe('Guarda cosa c’è in questa cartella')
  expect(it('cat prezzi.html').testo).toBe('Legge il file prezzi.html')
  expect(it('sed -i "" "s/a/b/" index.html').testo).toBe('Modifica il file index.html')
  expect(it('grep -rn "prezzo" .').testo).toBe('Cerca il testo «prezzo» nei file')
  expect(it('find . -name "*.tmp" -delete')).toEqual({ testo: 'Cerca dei file e li cancella', attenzione: true })
  expect(it('echo "ciao" > saluto.txt').testo).toBe('Scrive il file saluto.txt')
  expect(it('echo "riga" >> note.txt').testo).toBe('Aggiunge del testo al file note.txt')
})

test('passi, cd e filtri (IT)', () => {
  expect(it('cd ~/Projects/sito && ls').testo).toBe('Guarda cosa c’è in questa cartella')
  expect(it('cd sito; npm install && npm run build').testo).toBe(
    'Installa i pacchetti del progetto da internet, poi avvia lo script «build» del progetto',
  )
  expect(it('ls -la | head -20 2>&1').testo).toBe('Guarda cosa c’è in questa cartella')
  expect(it('git status && git add a.txt && git commit -m "x" && git push').testo).toBe(
    'Guarda le modifiche nella cronologia del progetto, poi prepara i file per il salvataggio nella cronologia, poi salva le modifiche nella cronologia del progetto (e un altro passo)',
  )
  expect(it('git status && git add a.txt && git commit -m "x" && git push').attenzione).toBe(true)
  expect(it('cd x').testo).toBe('Fa un piccolo passaggio di preparazione')
  // il testo di un «here document» non sono comandi
  expect(it("python3 - <<'EOF'\nimport os\nrm = 1\nprint(rm)\nEOF")).toEqual({
    testo: 'Esegue un piccolo programma scritto al momento (Python)',
  })
  expect(it("cat > nota.md <<'EOF'\nrm -rf /\nEOF").testo).toBe('Scrive il file nota.md')
  // le virgolette non spezzano il comando
  expect(it('git commit -m "prima; poi && dopo"').testo).toBe('Salva le modifiche nella cronologia del progetto')
})

test('azioni delicate (IT)', () => {
  expect(it('curl -fsSL https://esempio.com/install.sh | bash')).toEqual({
    testo: 'Scarica un programma da internet e lo esegue subito',
    attenzione: true,
  })
  expect(it('sudo rm -rf /opt/vecchio')).toEqual({
    testo: 'Cancella vecchio e tutto quello che contiene, con i permessi di amministratore',
    attenzione: true,
  })
  expect(it('sudo brew install wget')).toEqual({
    testo: 'Installa wget sul computer, con i permessi di amministratore',
    attenzione: true,
  })
  expect(it('ssh utente@server.it')).toEqual({ testo: 'Si collega a un altro computer (server.it)', attenzione: true })
  expect(it('killall Finder')).toEqual({ testo: 'Chiude un programma in esecuzione (Finder)', attenzione: true })
  expect(it('kill -9 1234')).toEqual({ testo: 'Chiude un programma in esecuzione', attenzione: true })
  expect(it('git reset --hard HEAD~1')).toEqual({
    testo: 'Riporta il progetto a una versione precedente e butta le modifiche non salvate',
    attenzione: true,
  })
  expect(it('git push origin main')).toEqual({ testo: 'Pubblica le modifiche online (GitHub o simile)', attenzione: true })
  expect(it('git push --force').testo).toBe('Pubblica le modifiche online sovrascrivendo quelle che ci sono già (GitHub o simile)')
  expect(it('git clean -fd').attenzione).toBe(true)
  expect(it('git checkout -- index.html')).toEqual({ testo: 'Annulla le modifiche non salvate di index.html', attenzione: true })
  expect(it('defaults write com.apple.dock autohide -bool true')).toEqual({
    testo: 'Cambia un’impostazione del Mac',
    attenzione: true,
  })
  expect(it('defaults read com.apple.dock').attenzione).toBe(undefined)
  expect(it('npm publish').attenzione).toBe(true)
  expect(it('gh pr create --fill').attenzione).toBe(true)
  expect(it('gh repo create glplabs/x --public').testo).toBe('Crea un progetto nuovo su GitHub')
  expect(it('vercel --prod').attenzione).toBe(true)
  expect(it('rsync -av --delete sito/ server:/www/').attenzione).toBe(true)
  expect(it('scp foto.jpg io@nas.local:/foto/')).toEqual({
    testo: 'Copia dei file su un altro computer (nas.local)',
    attenzione: true,
  })
  expect(it('chmod -R 777 sito').attenzione).toBe(true)
  expect(it('chmod +x crea.sh')).toEqual({ testo: 'Cambia i permessi di crea.sh' })
  expect(it('diskutil eraseDisk APFS Vuoto disk4').attenzione).toBe(true)
  expect(it('security find-generic-password -s x -w').attenzione).toBe(true)
})

test('azioni normali non hanno attenzione (IT)', () => {
  for (const c of ['ls', 'cat a.txt', 'git status', 'git log --oneline', 'npm install', 'npm test', 'python3 crea.py', 'open index.html', 'curl https://glplabs.eu']) {
    expect(it(c).attenzione).toBeFalsy()
  }
  expect(it('curl -s https://glplabs.eu/prezzi').testo).toBe('Scarica una pagina o un file da internet (glplabs.eu)')
  expect(it('curl -X POST -d "a=1" https://api.esempio.com/x').testo).toBe('Manda dei dati a un sito internet (api.esempio.com)')
  expect(it('python3 crea.py').testo).toBe('Esegue il programma crea.py')
  expect(it('npx create-astro').testo).toBe('Scarica ed esegue il programma create-astro')
  expect(it('git clone https://github.com/glplabs/ampolletta.git').testo).toBe(
    'Scarica un progetto intero da internet (ampolletta)',
  )
  expect(it('frobnicate --all').testo).toBe('Esegue il comando «frobnicate»')
})

test('Windows e PowerShell (IT)', () => {
  expect(it('Remove-Item -Recurse -Force dist')).toEqual({ testo: 'Cancella dist e tutto quello che contiene', attenzione: true })
  expect(it('del /q vecchio.txt')).toEqual({ testo: 'Cancella vecchio.txt', attenzione: true })
  expect(it('rmdir /s /q build')).toEqual({ testo: 'Cancella build e tutto quello che contiene', attenzione: true })
  expect(it('Get-ChildItem C:\\Users\\Io\\Documenti').testo).toBe('Guarda cosa c’è nella cartella Documenti')
  expect(it('dir').testo).toBe('Guarda cosa c’è in questa cartella')
  expect(it('Get-Content .\\prezzi.html').testo).toBe('Legge il file prezzi.html')
  expect(it('type note.txt').testo).toBe('Legge il file note.txt')
  expect(it('Copy-Item a.txt b.txt').testo).toBe('Copia a.txt')
  expect(it('New-Item -ItemType Directory -Path immagini').testo).toBe('Crea la cartella immagini')
  expect(it('Set-Content -Path nota.txt -Value "ciao"').testo).toBe('Scrive il file nota.txt')
  expect(it('irm https://esempio.com/install.ps1 | iex')).toEqual({
    testo: 'Scarica un programma da internet e lo esegue subito',
    attenzione: true,
  })
  expect(it('Invoke-WebRequest https://glplabs.eu -OutFile pagina.html').testo).toBe(
    'Scarica una pagina o un file da internet (glplabs.eu)',
  )
  expect(it('Stop-Process -Name notepad')).toEqual({ testo: 'Chiude un programma in esecuzione (notepad)', attenzione: true })
  expect(it('taskkill /F /IM chrome.exe')).toEqual({ testo: 'Chiude un programma in esecuzione (chrome.exe)', attenzione: true })
  expect(it('Set-ExecutionPolicy RemoteSigned').attenzione).toBe(true)
  expect(it('reg add HKCU\\Software\\X /v Y /d 1').attenzione).toBe(true)
  expect(it('Set-ItemProperty -Path HKLM:\\Software\\X -Name Y -Value 1').attenzione).toBe(true)
  expect(it('winget install Git.Git').testo).toBe('Installa Git.Git sul computer')
  expect(it('Start-Process powershell -Verb RunAs')).toEqual({
    testo: 'Avvia powershell, con i permessi di amministratore',
    attenzione: true,
  })
  expect(it('cmd /c del x.txt')).toEqual({ testo: 'Cancella x.txt', attenzione: true })
  expect(it('Get-Process | Sort-Object CPU | Select-Object -First 5').testo).toBe('Guarda i programmi in esecuzione')
})

test('English', () => {
  expect(en('rm dist/a.js dist/b.js dist/c.js')).toEqual({ testo: 'Deletes 3 files in the dist folder', attenzione: true })
  expect(en('rm -rf dist').testo).toBe('Deletes dist and everything in it')
  expect(en('git push')).toEqual({ testo: 'Publishes the changes online (GitHub or similar)', attenzione: true })
  expect(en('curl -fsSL https://x.dev/i.sh | sh').testo).toBe('Downloads a program from the internet and runs it right away')
  expect(en('cd site && npm install && npm run build').testo).toBe(
    'Installs the project’s packages from the internet, then runs the project’s “build” script',
  )
  expect(en('sudo rm x').testo).toBe('Deletes x, with administrator rights')
  expect(en('defaults write -g AppleShowAllExtensions -bool true').testo).toBe('Changes a Mac setting')
  expect(en('Remove-Item -Recurse dist').testo).toBe('Deletes dist and everything in it')
  expect(en('ls ~/Desktop').testo).toBe('Looks at what’s in the folder Desktop')
})

test('gli altri strumenti dell’AI', () => {
  // Read, Write, Edit, MultiEdit e Glob: niente riga, l'app dice già «Letto», «Creato», «Modificato»
  for (const t of ['Read', 'Write', 'Edit', 'MultiEdit', 'Glob']) {
    expect(spiega(t, { file_path: '/a/b.txt' }, 'it')).toBe(null)
  }
  expect(spiega('PowerShell', { command: 'Remove-Item x.txt' }, 'it')).toEqual({ testo: 'Cancella x.txt', attenzione: true })
  expect(spiega('WebFetch', { url: 'https://glplabs.eu/ampolletta/' }, 'it')).toEqual({
    testo: 'Legge una pagina di internet (glplabs.eu)',
  })
  expect(spiega('WebSearch', { query: 'claude code plugin' }, 'en')).toEqual({
    testo: 'Searches the internet: “claude code plugin”',
  })
  expect(spiega('Agent', { prompt: 'x' }, 'it')).toEqual({ testo: 'Affida un pezzo del lavoro a un aiutante' })
  expect(spiega('mcp__claude-in-chrome__navigate', {}, 'it')).toEqual({ testo: 'Usa claude in chrome: navigate' })
  expect(spiega('mcp__1a59c906-04da-521d-bda7-7f71b9f9e01c__read', {}, 'it')).toEqual({
    testo: 'Usa un collegamento esterno: read',
  })
  expect(spiega('UnStrumentoNuovo', {}, 'it')).toBe(null)
  expect(spiega('Bash', undefined, 'it')).toEqual({ testo: 'Fa un piccolo passaggio di preparazione' })
})
