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
- `/gabbiere off` hides the lines, `/gabbiere on` brings them back. `/gabbiere` shows a short summary (see below).
- When the app folds several actions into one group, Gabbiere writes one line per action under it.
- It speaks Italian if your computer is in Italian, English otherwise.

The name comes from the *gabbiere*, the sailor on lookout at the top of the mast, who called out to the deck what he saw.

## What to do when you see ⚠

Nothing, if you expected it: you asked the AI to publish, and the line says it publishes. If you didn't expect it, tell the AI: *“Stop and explain why.”* Gabbiere only explains: it never blocks anything.

## What /gabbiere shows

Type `/gabbiere` in the chat. You get a few lines, each saying what it means and whether you need to do anything:

- **On** or **Off**: whether the lines are showing. Off: type `/gabbiere on`.
- **What ⚠ means**, as above.
- **Updates**: *All good: you have the latest version* when nothing is needed; otherwise what to type to get the new version.
- **Automatic updates on or off** (only if you installed from GitHub): on, nothing to do; off, it tells you how to turn them on from `/plugin`.
- **Version X.Y.Z** at the bottom: the version of Gabbiere you are using, read from the plugin itself.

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
5. Turn on automatic updates once, so Gabbiere keeps itself up to date (see Updates).

**From a terminal session:**

```
/plugin install gabbiere --marketplace glplabs/gabbiere
```

## Uninstall

From the app: **Plugins** › Gabbiere › **⋯** › remove. From a terminal session: `/plugin uninstall gabbiere`. To just hide the lines for a while, without removing it: `/gabbiere off`.

## Updates

- **Installed from Claude's plugin library or another marketplace:** updates come from there. Gabbiere never goes online and shows no notice about new versions. If a chat is still running an older version than the one installed, it tells you to type `/reload-plugins`.
- **Installed from GitHub (`glplabs/gabbiere`):** Claude Code keeps automatic updates off for every marketplace that isn't Anthropic's, and only you can turn them on. Once: type `/plugin`, go to the marketplaces, pick gabbiere and turn on auto-update (in the desktop app: **Plugins** › **Add** › **Manage marketplaces** › **⋯** next to gabbiere). From then on new versions arrive by themselves when you reopen the Claude app. Until you do, a short notice says when a new version is out, once, and how to get it: `/plugin` › Gabbiere › **Update**.
- A chat that is already open keeps the version it started with, which keeps working; type `/reload-plugins` there to switch now.

## Words you'll see

- **Plugin**: an add-on for Claude Code. Gabbiere is one.
- **Marketplace**: the list a plugin is installed from. Gabbiere's is `glplabs/gabbiere` on GitHub.
- **Command** (shell command): an instruction the AI types to the computer, like `rm` (delete) or `git push` (publish). Gabbiere's line says what it does.
- **Project history (git)**: the saved versions of a project. *Saves the changes in the project history* means a new saved version (commit); *publishes online* means sending them to GitHub (push).
- **Branch**: a parallel version of a project, to try changes without touching the main one.
- **Packages**: ready-made pieces of software a project downloads from the internet (npm, pip, brew).
- **Script**: a small saved program, like the project's “build” or “test”.
- **Administrator rights** (`sudo`, RunAs): permission to change the whole computer, not just your files.
- **Pull request / merge**: proposing changes on GitHub / accepting them.
- **Docker, database, API, Keychain, Registry**: tools and places on the computer or online the AI may use; the line says what it does with them. If in doubt, ask your AI: *“What is this and is it safe?”*
- **`/reload-plugins`**: makes an open chat use the newest installed plugins, without reopening the app.

## What it runs, reads and sends

- **This plugin is a mod: it loads its own code inside Claude Code.** To turn it off, disable the plugin under `/plugin`.
- It reads the actions the AI asks Claude Code to run (the command and its input), only to write the line under them. It doesn't read your messages, your files or your Claude login, and it keeps nothing of what it reads.
- Once per session it checks your system language, to speak Italian if your computer is in Italian and English otherwise: on a Mac it runs `/usr/bin/defaults read -g AppleLanguages`, on Windows `reg query "HKCU\Control Panel\International" /v LocaleName` (read only), on Linux it reads `LANG`.
- It keeps a few small values on your computer: whether the lines are on, whether it already showed the welcome and the update notice, and when it last looked for a new version.
- It reads, and never writes, two Claude Code files in `~/.claude/plugins`: `installed_plugins.json`, to know which version is installed and where it was installed from, and, only if installed from GitHub, `known_marketplaces.json` and the `extraKnownMarketplaces` setting, to know whether automatic updates are on. It changes no settings and writes no files at all.
- It reads a few environment variables: `HOME`, `USERPROFILE` and `CLAUDE_CONFIG_DIR` to find the Claude Code folder, `LANG` and `GABBIERE_LANG` for the language, `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` to skip the version check.
- It adds the `/gabbiere` command and draws its line under each action in Claude Code's own action rows; it shows its welcome and update notices as short pop-up messages.
- Only if you installed it from GitHub (`glplabs/gabbiere`), once a day it reads the latest version number from GitHub (`raw.githubusercontent.com/glplabs/gabbiere/main/gabbiere/.claude-plugin/plugin.json`). It sends nothing about you or your work: it only reads that number. `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` turns the check off. No server, no analytics.
- The first time it starts it shows one short welcome line, once.

## Italiano

Gabbiere è un plugin gratuito di GLP Labs per Claude Code (scheda Code dell'app Claude, Terminale, VS Code). Gabbiere è una «mod»: carica il proprio codice dentro Claude Code. Per spegnerla si disattiva il plugin in `/plugin`. Sotto ogni azione dell'AI aggiunge una riga che dice, in parole semplici, cosa fa: `↳ Installa i pacchetti del progetto da internet, poi avvia lo script «build» del progetto`. Le azioni delicate iniziano con **⚠ Attenzione:** (cancellare file, pubblicare online, permessi di amministratore, scaricare ed eseguire subito un programma, collegarsi a un altro computer, chiudere programmi, annullare modifiche, cambiare impostazioni del sistema): `⚠ Attenzione: Cancella 3 file nella cartella dist`. La parola c'è perché nell'app il colore arancione non si vede. Niente riga per leggere, creare e modificare i file: l'app scrive già «Letto», «Creato», «Modificato». Capisce anche i comandi di Windows e PowerShell. Usa regole fisse, non l'AI: non costa niente e non consuma i limiti. `/gabbiere spegni` toglie le righe, `/gabbiere accendi` le rimette, `/gabbiere` mostra un breve riepilogo. Parla italiano se il computer è in italiano. Spiega e basta: non blocca niente (per fermare le azioni sbagliate delle AI c'è Guardiano, app per Mac di GLP Labs). Funziona dove gira Claude Code: Mac, Windows e Linux (provato su Mac); non nella chat normale di claude.ai. Va bene con qualsiasi piano di Claude. Il nome viene dal gabbiere, il marinaio di vedetta in cima all'albero. Quando l'app raccoglie più azioni in un gruppo, Gabbiere scrive sotto una riga per ogni azione.

**Quando vedi ⚠:** se te l'aspettavi (hai chiesto di pubblicare, e la riga dice che pubblica), non devi fare niente. Se non te l'aspettavi, scrivi all'AI: *«Fermati e spiegami perché»*. Gabbiere spiega e basta: non blocca niente.

**Cosa mostra `/gabbiere`:** scrivilo nella chat. Ogni riga dice cosa vuol dire e se devi fare qualcosa: **Acceso** o **Spento** (spento: scrivi `/gabbiere accendi`); cosa vuol dire ⚠; gli aggiornamenti (*Tutto a posto: hai l'ultima versione* quando non serve niente, altrimenti cosa scrivere per avere la nuova); solo se l'hai installato da GitHub, l'aggiornamento automatico acceso (niente da fare) o spento (dice come accenderlo da `/plugin`); in fondo **Versione X.Y.Z**, la versione di Gabbiere che stai usando, letta dal plugin.

**Installare dall'app Claude, senza Terminale:** **Plugin** (nella barra a sinistra) › **Aggiungi** › **Aggiungi marketplace** › **Aggiungi da un repository** › scrivi `glplabs/gabbiere` › accanto a Gabbiere **Aggiungi a questo computer** › **Continua**. L'avviso che «potrebbe eseguire codice» compare per tutti i plugin di questo tipo: Gabbiere legge solo la lingua del computer e non manda niente di tuo. Poi apri una sessione nuova.

**Disinstallare:** Plugin › Gabbiere › ⋯ › Rimuovi. Per toglierlo solo per un po', senza disinstallarlo: `/gabbiere spegni`.

**Aggiornamenti:** se l'hai installato dalla libreria dei plugin di Claude o da un altro marketplace, gli aggiornamenti arrivano da lì: Gabbiere non va mai in rete e non dà avvisi sulle versioni nuove. Se l'hai installato da GitHub (`glplabs/gabbiere`), Claude Code tiene spento l'aggiornamento automatico e solo tu puoi accenderlo, una volta: scrivi `/plugin`, vai ai marketplace, scegli gabbiere e accendi l'aggiornamento automatico (nell'app: Plugin › Aggiungi › Gestisci marketplace › ⋯ accanto a gabbiere). Da lì le versioni nuove arrivano da sole quando riapri l'app Claude; finché è spento, un avviso breve, una volta sola, dice quando esce una versione nuova e come averla (`/plugin` › Gabbiere › Aggiorna). In tutti i casi una chat già aperta tiene la sua versione, che continua a funzionare; per passare subito alla nuova scrivi lì `/reload-plugins`.

**Parole che incontri:**

- **Plugin**: un'aggiunta per Claude Code. Gabbiere è un plugin.
- **Marketplace**: l'elenco da cui si installa un plugin. Quello di Gabbiere è `glplabs/gabbiere` su GitHub.
- **Comando**: un'istruzione che l'AI scrive al computer, come `rm` (cancella) o `git push` (pubblica). La riga di Gabbiere dice cosa fa.
- **Cronologia del progetto (git)**: le versioni salvate di un progetto. *Salva le modifiche nella cronologia* vuol dire una versione salvata in più (commit); *pubblica online* vuol dire mandarle su GitHub (push).
- **Ramo**: una versione parallela del progetto, per provare modifiche senza toccare quella principale.
- **Pacchetti**: pezzi di programma già pronti che un progetto scarica da internet (npm, pip, brew).
- **Script**: un piccolo programma salvato nel progetto, come «build» (prepara) o «test» (prova).
- **Permessi di amministratore** (`sudo`, RunAs): il permesso di cambiare tutto il computer, non solo i tuoi file.
- **Pull request / merge**: proporre delle modifiche su GitHub / accettarle.
- **Docker, database, API, Portachiavi, registro di Windows**: strumenti e posti del computer o di internet che l'AI può usare; la riga dice cosa ci fa. Nel dubbio chiedi alla tua AI: *«Che cos'è e si può fare senza rischi?»*
- **`/reload-plugins`**: fa usare a una chat aperta i plugin installati più nuovi, senza riaprire l'app.

**Cosa legge e cosa manda:** legge solo le azioni che l'AI chiede di eseguire, per scrivere la riga, e non le conserva; non legge i tuoi messaggi, i tuoi file né il tuo accesso a Claude. Solo se l'hai installato da GitHub, in rete legge soltanto, una volta al giorno, il numero dell'ultima versione: non manda niente di tuo. Non scrive nessun file.

## Support

Questions and bugs: open an issue on GitHub or write from [glplabs.eu](https://glplabs.eu).

## License

Apache License 2.0 — see [LICENSE](LICENSE). «Gabbiere» and «GLP Labs» are names of GLP Labs: a modified copy needs a name of its own.
