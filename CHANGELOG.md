# Changelog

## 0.1.0 — December 7, 2026

- First release: under every action the AI takes, one line in plain words saying what it does. Sensitive actions start with `⚠ Warning:` (deleting, publishing online, `sudo`, `curl … | sh`, `ssh`, `kill`, `git reset`, `defaults write`, the Windows Registry and more), because in the desktop app the orange color doesn't show.
- Commands of the Mac and Linux terminal (Bash, zsh) and of Windows (PowerShell, cmd): files and folders, internet, packages and programs, git and GitHub, system settings. Long commands with several steps become one sentence; the text of here-documents and quoted strings is not mistaken for commands.
- No line for reading, creating and editing files: the app already says “Read”, “Created”, “Edited”.
- Fixed rules, no AI: it costs nothing and doesn't use your limits.
- `/gabbiere off` and `/gabbiere on` (Italian: `/gabbiere spegni`, `/gabbiere accendi`) hide and bring back the lines; the choice holds for the chats you open next. `/gabbiere` shows the state, the version and whether automatic updates are on.
- Updates like Ampolletta 0.1.3: `/gabbiere auto` turns on automatic updates; a short notice, once, says when a new version is out or a chat runs an older one. Once a day Gabbiere reads the latest version number from GitHub and sends nothing; `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` turns the check off.
- Italian and English, following the system language (Mac, Windows, Linux).
- Tests: 26 automatic tests pass (sentences in Italian and English for Mac, Linux and Windows commands; sensitive actions; the line on terminal, desktop app, VS Code and mobile; no line in the full view; welcome once; `/gabbiere` on and off; Windows in Italian; updates: new version, a chat left behind, automatic updates on, off in settings, not from the marketplace, no network check when turned off, test versions). `claude plugin validate` passes. The first version of the rules (Italian only) was tried live in the Claude app on December 6; 0.1.0 itself was not yet tried live.

---

## Versioni (italiano)

### 0.1.0 — 7 dicembre 2026

- Prima versione: sotto ogni azione dell'AI una riga in parole semplici che dice cosa fa. Le azioni delicate iniziano con `⚠ Attenzione:` (cancellare, pubblicare online, `sudo`, `curl … | sh`, `ssh`, `kill`, `git reset`, `defaults write`, il registro di Windows e altre), perché nell'app il colore arancione non si vede.
- Comandi del Terminale di Mac e Linux (Bash, zsh) e di Windows (PowerShell, cmd): file e cartelle, internet, pacchetti e programmi, git e GitHub, impostazioni del sistema. I comandi lunghi con più passi diventano una frase sola; il testo dei «here document» e quello tra virgolette non vengono scambiati per comandi.
- Niente riga per leggere, creare e modificare i file: l'app scrive già «Letto», «Creato», «Modificato».
- Regole fisse, niente AI: non costa niente e non consuma i limiti.
- `/gabbiere spegni` e `/gabbiere accendi` tolgono e rimettono le righe; la scelta vale anche per le chat che apri dopo. `/gabbiere` dice lo stato, la versione e se l'aggiornamento automatico è acceso.
- Aggiornamenti come Ampolletta 0.1.3: `/gabbiere automatico` accende l'aggiornamento automatico; un avviso breve, una volta sola, dice quando esce una versione nuova o quando una chat usa una versione più vecchia. Una volta al giorno Gabbiere legge su GitHub il numero dell'ultima versione e non manda niente; `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` spegne il controllo.
- Italiano e inglese, secondo la lingua del sistema (Mac, Windows, Linux).
- Prove: 26 prove automatiche passate (frasi in italiano e in inglese per i comandi di Mac, Linux e Windows; azioni delicate; la riga su Terminale, app, VS Code e telefono; niente riga nella vista completa; benvenuto una volta sola; `/gabbiere` acceso e spento; Windows in italiano; aggiornamenti: versione nuova, chat rimasta indietro, aggiornamento automatico acceso, spento nelle impostazioni, non installato dal marketplace, nessun controllo in rete quando è spento, versioni di prova). `claude plugin validate` passato. La prima versione delle regole (solo italiano) è stata provata dal vivo nell'app Claude il 6 dicembre; la 0.1.0 non ancora.
