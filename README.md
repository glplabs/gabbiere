# Gabbiere

**What the AI is doing, in plain words, under every action.** · *Cosa fa l'AI, in parole semplici, sotto ogni azione.*

![Gabbiere](gabbiere/.claude-plugin/icon.png)

Gabbiere is a free plugin by [GLP Labs](https://glplabs.eu) for Claude Code: the Code tab of the Claude desktop app, the Terminal and VS Code. Under every action the AI takes, it adds one short line that says what the action does, in plain words:

```
Bash(rm dist/a.js dist/b.js dist/c.js)
  ⚠ Warning: Deletes 3 files in the dist folder

Bash(cd site && npm install && npm run build)
  ↳ Installs the project’s packages from the internet, then runs the project’s “build” script
```

- Every command gets its line: deleting, copying, downloading, installing, publishing, git, GitHub, and the commands of Windows and PowerShell too.
- Sensitive actions start with **⚠ Warning:** — deleting files, publishing online (`git push`, `npm publish`, deploys), administrator rights (`sudo`), downloading and running a program right away (`curl … | sh`, `irm … | iex`), connecting to another computer (`ssh`), closing programs (`kill`), undoing changes (`git reset`), changing system settings (`defaults write`, the Windows Registry). The word is there because in the desktop app the orange color doesn't show.
- No line for reading, creating and editing files: the app already says “Read”, “Created”, “Edited”.
- It uses fixed rules, not the AI: it costs nothing and doesn't touch your usage limits. Every line appears at once.
- `/gabbiere off` hides the lines, `/gabbiere on` brings them back. `/gabbiere` shows whether they are on, the version and whether automatic updates are on.
- It speaks Italian if your computer is in Italian, English otherwise.

The name comes from the *gabbiere*, the sailor on lookout at the top of the mast, who called out to the deck what he saw.

## Examples

1. **Know what's being deleted.** The AI runs `rm -rf dist`. Under it: `⚠ Warning: Deletes dist and everything in it`. You know at a glance, without reading the command.
2. **Spot what goes online.** `git push origin main` reads `⚠ Warning: Publishes the changes online (GitHub or similar)`: your work is leaving your computer.
3. **Understand long commands.** `cd site && npm install && npm run build` becomes one sentence: it installs the project's packages, then runs the build.
4. **Notice risky installs.** `curl -fsSL https://example.com/install.sh | bash` reads `⚠ Warning: Downloads a program from the internet and runs it right away`.
5. **On Windows too.** `Remove-Item -Recurse dist` reads `⚠ Warning: Deletes dist and everything in it`.

## What it doesn't do

- It explains, it doesn't block: it never approves or refuses anything for you. To stop the AI's wrong moves before they happen, there's [Guardiano](https://glplabs.eu), a Mac app by GLP Labs.
- The rules cover the common commands. For an unusual one the line stays general: `Runs the “frobnicate” command`.
- It doesn't run in the regular claude.ai chat: plugins that draw on screen exist only in Claude Code.

## Requirements

- A recent Claude desktop app or Claude Code, on Mac, Windows or Linux. Gabbiere works wherever Claude Code runs (desktop Code tab, Terminal, VS Code); tested on Mac.
- Any Claude plan: Gabbiere doesn't call the AI.

## Install

**From the Claude desktop app, no Terminal:**

1. Open **Plugins** (in the sidebar, or **+** next to the prompt box › Plugins › Manage plugins).
2. Click **Add** › **Add marketplace** › **Add from a repository**, and enter `glplabs/gabbiere`.
3. Next to Gabbiere, click **Add to this computer**, then **Continue**. Claude warns that plugins can run code: Gabbiere only checks your system language (see below) and sends nothing about you anywhere.
4. Open a new session: the lines appear under the AI's actions.
5. Type `/gabbiere auto` once, so Gabbiere keeps itself up to date (see Updates).

**From a terminal session:**

```
/plugin install gabbiere --marketplace glplabs/gabbiere
```

## Uninstall

From the app: **Plugins** › Gabbiere › **⋯** › remove. From a terminal session: `/plugin uninstall gabbiere`. To just hide the lines for a while, without removing it: `/gabbiere off`.

## Updates

Claude Code keeps automatic updates off for every plugin marketplace that isn't Anthropic's, and only you can turn them on: the author of a plugin can't.

- **Once:** type `/gabbiere auto` (in Italian, `/gabbiere automatico`). Gabbiere turns on automatic updates for its marketplace, the same switch as `/plugin` › Marketplaces in a terminal session. From then on new versions download by themselves and reach every chat you open afterwards. A chat that is already open keeps the version it started with, which keeps working; type `/reload-plugins` there to switch now.
- **What it tells you:** when a new version is out and automatic updates are off, a short notice says so, once. When a chat is still running an older version than the one installed, a notice says that too.
- **By hand, from the app:** **Plugins** › **Add** › **Manage marketplaces** › **⋯** next to gabbiere › **Check for updates**, then **Plugins** › Gabbiere › **Update**.

## What it runs, reads and sends

- It reads the actions the AI asks Claude Code to run (the command and its input), only to write the line under them. It doesn't read your messages, your files or your Claude login, and it keeps nothing of what it reads.
- Once per session it checks your system language, to speak Italian if your computer is in Italian and English otherwise: on a Mac it runs `/usr/bin/defaults read -g AppleLanguages`, on Windows `powershell.exe -NoProfile -Command (Get-UICulture).Name`, on Linux it reads `LANG`.
- It keeps a few small values on your computer: whether the lines are on, whether it already showed the welcome and the update notice, and when it last looked for a new version.
- It reads two Claude Code files in `~/.claude/plugins`: `installed_plugins.json`, to know which version is installed, and `known_marketplaces.json`, to know whether automatic updates are on. It writes `known_marketplaces.json` only when you type `/gabbiere auto`, and changes only Gabbiere's `autoUpdate`.
- Once a day it reads the latest version number from GitHub (`raw.githubusercontent.com/glplabs/gabbiere/main/gabbiere/.claude-plugin/plugin.json`). It sends nothing about you or your work: it only reads that number. `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` turns the check off. No server, no analytics.
- The first time it starts it shows one short welcome line, once.

## Italiano

Gabbiere è un plugin gratuito di GLP Labs per Claude Code (scheda Code dell'app Claude, Terminale, VS Code). Sotto ogni azione dell'AI aggiunge una riga che dice, in parole semplici, cosa fa: `↳ Installa i pacchetti del progetto da internet, poi avvia lo script «build» del progetto`. Le azioni delicate iniziano con **⚠ Attenzione:** (cancellare file, pubblicare online, permessi di amministratore, scaricare ed eseguire subito un programma, collegarsi a un altro computer, chiudere programmi, annullare modifiche, cambiare impostazioni del sistema): `⚠ Attenzione: Cancella 3 file nella cartella dist`. La parola c'è perché nell'app il colore arancione non si vede. Niente riga per leggere, creare e modificare i file: l'app scrive già «Letto», «Creato», «Modificato». Capisce anche i comandi di Windows e PowerShell. Usa regole fisse, non l'AI: non costa niente e non consuma i limiti. `/gabbiere spegni` toglie le righe, `/gabbiere accendi` le rimette, `/gabbiere` dice se sono accese, la versione e se l'aggiornamento automatico è acceso. Parla italiano se il computer è in italiano. Spiega e basta: non blocca niente (per fermare le azioni sbagliate delle AI c'è Guardiano, app per Mac di GLP Labs). Funziona dove gira Claude Code: Mac, Windows e Linux (provato su Mac); non nella chat normale di claude.ai. Va bene con qualsiasi piano di Claude. Il nome viene dal gabbiere, il marinaio di vedetta in cima all'albero.

**Installare dall'app Claude, senza Terminale:** **Plugin** (nella barra a sinistra) › **Aggiungi** › **Aggiungi marketplace** › **Aggiungi da un repository** › scrivi `glplabs/gabbiere` › accanto a Gabbiere **Aggiungi a questo computer** › **Continua**. L'avviso che «potrebbe eseguire codice» compare per tutti i plugin di questo tipo: Gabbiere legge solo la lingua del computer e non manda niente di tuo. Poi apri una sessione nuova.

**Disinstallare:** Plugin › Gabbiere › ⋯ › Rimuovi. Per toglierlo solo per un po', senza disinstallarlo: `/gabbiere spegni`.

**Aggiornamenti:** per i plugin che non vengono da Anthropic, Claude Code tiene spento l'aggiornamento automatico e solo tu puoi accenderlo. Scrivi una volta `/gabbiere automatico`: da lì le versioni nuove arrivano da sole nelle chat che apri dopo. Una chat già aperta tiene la sua versione, che continua a funzionare; per passare subito alla nuova scrivi lì `/reload-plugins`. Un avviso breve, una volta sola, dice quando esce una versione nuova e quando una chat è rimasta indietro. A mano, dall'app: Plugin › Aggiungi › Gestisci marketplace › ⋯ accanto a gabbiere › Verifica aggiornamenti, poi Plugin › Gabbiere › Aggiorna.

**Cosa legge e cosa manda:** legge solo le azioni che l'AI chiede di eseguire, per scrivere la riga, e non le conserva; non legge i tuoi messaggi, i tuoi file né il tuo accesso a Claude. In rete legge soltanto, una volta al giorno, il numero dell'ultima versione su GitHub: non manda niente di tuo.

## Support

Questions and bugs: open an issue on GitHub or write from [glplabs.eu](https://glplabs.eu).

## License

Apache License 2.0 — see [LICENSE](LICENSE). «Gabbiere» and «GLP Labs» are names of GLP Labs: a modified copy needs a name of its own.
