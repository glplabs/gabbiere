# Changelog

## 0.1.5 — December 20, 2026

- Ready for Claude's plugin library. If you installed Gabbiere from the library or from another marketplace, updates come from there: Gabbiere never goes online and shows no notice about new versions. Only if you installed it from GitHub (`glplabs/gabbiere`) does it read the latest version number once a day and tell you when a new one is out.
- Gabbiere no longer writes any Claude Code file. `/gabbiere auto` is gone: to turn on automatic updates, type `/plugin`, go to the marketplaces, pick gabbiere and turn on auto-update; `/gabbiere` explains how when they are off.
- Guide updated in English and Italian.
- Tests: 37 automatic tests pass (new ones for the library, another marketplace and a test folder: no network, no notices, no files written). `claude plugin validate --profile directory --strict` and the TypeScript check pass.

## 0.1.4 — December 11, 2026

- Clearer for everyone. Every message now says what it means and whether you need to do anything: “Nothing to do” when all is fine, otherwise exactly what to type. No more settings names or bare numbers: where only the Claude Code settings can help, it tells you what to ask your AI.
- `/gabbiere` now says *All good: you have the latest version* when nothing is needed, explains what lines with ⚠ mean (if you didn't expect one, tell the AI “Stop and explain why”), and shows **Version X.Y.Z** at the bottom, read from the plugin itself.
- New update notices: they say which version is out and what to type to get it. A new version arrives when you reopen the Claude app.
- “Runs a housekeeping command” now reads “Does a small setup step”.
- Guide: new sections “What to do when you see ⚠”, “What /gabbiere shows” and “Words you'll see”, in English and Italian.
- Tests: 33 automatic tests pass (one new on “All good” and the version at the bottom). `claude plugin validate` passes with no warnings.

## 0.1.3 — December 9, 2026

- When the app folds several actions into one group (“Ran 2 commands…”), Gabbiere now writes one line per action under it, wrapping onto the next rows. Before, the app put the sentences in a row on a single line and cut it with “…”. At most 6 lines, then “… and N more actions”; delicate actions (⚠) always show.
- Clearer sentences: `grep -c ""` now reads “Counts the lines in the file …”, and a single extra step reads “and one more step”.
- Tests: 32 automatic tests pass (four new ones on groups and sentences). `claude plugin validate` passes with no warnings. Tried live in the Claude desktop app on 9/12: a folded group shows its lines whole.

## 0.1.2 — December 9, 2026

- A long sentence now wraps onto the next rows instead of being cut with “…” at the end of the line: you always read it all. The rows below stay aligned under the first one.
- Tests: 28 automatic tests pass (the 27 from 0.1.1 plus one on a long sentence that wraps). `claude plugin validate` passes with no warnings.

## 0.1.1 — December 8, 2026

- Since Claude Code 2.1.334 a plugin can be told twice that a session started. Gabbiere now does its start-up work once per session anyway: one welcome line, one look at GitHub, one check every 10 minutes, so an update notice never shows twice.
- Checked against the Claude Code news of December 2026, nothing else changes. `/gabbiere` is a command of the plugin, not a skill, so it always answers in the chat. Installing from the app and updating don't change; from a terminal session the command stays `/plugin install gabbiere --marketplace glplabs/gabbiere`, which works with older versions too (the short form of Claude Code 2.1.337 doesn't).
- Tests: 27 automatic tests pass (the 26 from 0.1.0 plus one on a double start). `claude plugin validate` passes with no warnings.

## 0.1.0 — December 7, 2026

- First release: under every action the AI takes, one line in plain words saying what it does. Sensitive actions start with `⚠ Warning:` (deleting, publishing online, `sudo`, `curl … | sh`, `ssh`, `kill`, `git reset`, `defaults write`, the Windows Registry and more), because in the desktop app the orange color doesn't show.
- Commands of the Mac and Linux terminal (Bash, zsh) and of Windows (PowerShell, cmd): files and folders, internet, packages and programs, git and GitHub, system settings. Long commands with several steps become one sentence; the text of here-documents and quoted strings is not mistaken for commands.
- No line for reading, creating and editing files: the app already says “Read”, “Created”, “Edited”.
- Fixed rules, no AI: it costs nothing and doesn't use your limits.
- `/gabbiere off` and `/gabbiere on` (Italian: `/gabbiere spegni`, `/gabbiere accendi`) hide and bring back the lines; the choice holds for the chats you open next. `/gabbiere` shows the state, the version and whether automatic updates are on.
- Updates like Ampolletta 0.1.3: `/gabbiere auto` turns on automatic updates; a short notice, once, says when a new version is out or a chat runs an older one. Once a day Gabbiere reads the latest version number from GitHub and sends nothing; `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` turns the check off.
- Italian and English, following the system language (Mac, Windows, Linux).
- Tests: 26 automatic tests pass (sentences in Italian and English for Mac, Linux and Windows commands; sensitive actions; the line on terminal, desktop app, VS Code and mobile; no line in the full view; welcome once; `/gabbiere` on and off; Windows in Italian; updates: new version, a chat left behind, automatic updates on, off in settings, not from the marketplace, no network check when turned off, test versions). `claude plugin validate` passes. Tried live on December 7: installed from the Claude app (Plugins › Add) and used in a new session on Mac.

---

## Versioni (italiano)

### 0.1.5 — 20 dicembre 2026

- Pronto per la libreria dei plugin di Claude. Se hai installato Gabbiere dalla libreria o da un altro marketplace, gli aggiornamenti arrivano da lì: Gabbiere non va mai in rete e non dà avvisi sulle versioni nuove. Solo se l'hai installato da GitHub (`glplabs/gabbiere`) legge una volta al giorno il numero dell'ultima versione e ti dice quando ne esce una nuova.
- Gabbiere non scrive più nessun file di Claude Code. `/gabbiere automatico` non c'è più: per accendere l'aggiornamento automatico scrivi `/plugin`, vai ai marketplace, scegli gabbiere e accendilo; quando è spento, `/gabbiere` spiega come.
- Guida aggiornata in italiano e in inglese.
- Prove: 37 prove automatiche passate (nuove quelle per la libreria, un altro marketplace e una cartella di prova: niente rete, niente avvisi, nessun file scritto). `claude plugin validate --profile directory --strict` e il controllo dei tipi TypeScript passati.

### 0.1.4 — 11 dicembre 2026

- Più chiaro per tutti. Ogni messaggio ora dice cosa vuol dire e se devi fare qualcosa: «Non devi fare niente» quando è tutto a posto, altrimenti cosa scrivere esattamente. Niente più nomi di impostazioni o numeri senza spiegazione: dove servono le impostazioni di Claude Code, dice cosa chiedere alla tua AI.
- `/gabbiere` ora dice *Tutto a posto: hai l'ultima versione* quando non serve niente, spiega cosa vogliono dire le righe con ⚠ (se non te l'aspettavi, scrivi all'AI «Fermati e spiegami perché») e mostra in fondo **Versione X.Y.Z**, letta dal plugin.
- Avvisi di aggiornamento nuovi: dicono quale versione è uscita e cosa scrivere per averla. Una versione nuova arriva quando riapri l'app Claude.
- «Esegue un comando di servizio» ora si legge «Fa un piccolo passaggio di preparazione».
- Guida: sezioni nuove «Quando vedi ⚠», «Cosa mostra /gabbiere» e «Parole che incontri», in italiano e in inglese.
- Prove: 33 prove automatiche passate (una nuova su «Tutto a posto» e la versione in fondo). `claude plugin validate` passato senza avvisi.

### 0.1.3 — 9 dicembre 2026

- Quando l'app raccoglie più azioni in un gruppo («Eseguito 2 comandi…»), Gabbiere ora scrive sotto una riga per ogni azione, che va a capo. Prima l'app metteva le frasi in fila su una riga sola e la tagliava con «…». Al massimo 6 righe, poi «… e altre N azioni»; le azioni delicate (⚠) si vedono sempre.
- Frasi più chiare: `grep -c ""` ora dice «Conta le righe del file …», e un solo passo in più si legge «e un altro passo».
- Prove: 32 prove automatiche passate (quattro nuove su gruppi e frasi). `claude plugin validate` passato senza avvisi. Provata dal vivo nell'app Claude il 9/12: un gruppo chiuso mostra le sue righe intere.

### 0.1.2 — 9 dicembre 2026

- Una frase lunga ora va a capo sulle righe sotto, invece di essere tagliata con «…» alla fine della riga: si legge sempre tutta. Le righe sotto restano allineate alla prima.
- Prove: 28 prove automatiche passate (le 27 della 0.1.1 più una sulla frase lunga che va a capo). `claude plugin validate` passato senza avvisi.

### 0.1.1 — 8 dicembre 2026

- Da Claude Code 2.1.334 un plugin può ricevere due volte l'avviso che la sessione è partita. Ora Gabbiere fa comunque il lavoro dell'avvio una volta sola: un solo benvenuto, una sola lettura da GitHub, un solo controllo ogni 10 minuti, così l'avviso di versione nuova non compare mai due volte.
- Controllato con le novità di Claude Code di dicembre 2026; non cambia altro. `/gabbiere` è un comando del plugin, non una skill, quindi risponde sempre nella chat. Installazione dall'app e aggiornamenti non cambiano; dal Terminale il comando resta `/plugin install gabbiere --marketplace glplabs/gabbiere`, che funziona anche con le versioni meno recenti (la forma corta di Claude Code 2.1.337 no).
- Prove: 27 prove automatiche passate (le 26 della 0.1.0 più una sull'avvio doppio). `claude plugin validate` passato senza avvisi.

### 0.1.0 — 7 dicembre 2026

- Prima versione: sotto ogni azione dell'AI una riga in parole semplici che dice cosa fa. Le azioni delicate iniziano con `⚠ Attenzione:` (cancellare, pubblicare online, `sudo`, `curl … | sh`, `ssh`, `kill`, `git reset`, `defaults write`, il registro di Windows e altre), perché nell'app il colore arancione non si vede.
- Comandi del Terminale di Mac e Linux (Bash, zsh) e di Windows (PowerShell, cmd): file e cartelle, internet, pacchetti e programmi, git e GitHub, impostazioni del sistema. I comandi lunghi con più passi diventano una frase sola; il testo dei «here document» e quello tra virgolette non vengono scambiati per comandi.
- Niente riga per leggere, creare e modificare i file: l'app scrive già «Letto», «Creato», «Modificato».
- Regole fisse, niente AI: non costa niente e non consuma i limiti.
- `/gabbiere spegni` e `/gabbiere accendi` tolgono e rimettono le righe; la scelta vale anche per le chat che apri dopo. `/gabbiere` dice lo stato, la versione e se l'aggiornamento automatico è acceso.
- Aggiornamenti come Ampolletta 0.1.3: `/gabbiere automatico` accende l'aggiornamento automatico; un avviso breve, una volta sola, dice quando esce una versione nuova o quando una chat usa una versione più vecchia. Una volta al giorno Gabbiere legge su GitHub il numero dell'ultima versione e non manda niente; `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` spegne il controllo.
- Italiano e inglese, secondo la lingua del sistema (Mac, Windows, Linux).
- Prove: 26 prove automatiche passate (frasi in italiano e in inglese per i comandi di Mac, Linux e Windows; azioni delicate; la riga su Terminale, app, VS Code e telefono; niente riga nella vista completa; benvenuto una volta sola; `/gabbiere` acceso e spento; Windows in italiano; aggiornamenti: versione nuova, chat rimasta indietro, aggiornamento automatico acceso, spento nelle impostazioni, non installato dal marketplace, nessun controllo in rete quando è spento, versioni di prova). `claude plugin validate` passato. Provata dal vivo il 7 dicembre: installata dall'app Claude (Plugin › Aggiungi) e usata in una sessione nuova su Mac.
