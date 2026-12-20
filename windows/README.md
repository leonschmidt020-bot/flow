# Flow for Windows

**Flow** is a free, open-source voice dictation app. Hold a key, speak, let go – the text appears wherever your cursor is.
Speech recognition runs **100 % on your PC**: no cloud, no account, no telemetry.

> Flow is an independent project and is **not affiliated with Wispr** or Wispr Flow.

- Speech recognition: NVIDIA **Parakeet TDT 0.6B v3** (German, English + 23 more languages, detected automatically) via [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx). Optional: **Whisper large-v3-turbo**.
- Silero VAD trims silence and splits long dictations.
- Hold **Right Ctrl** (or Ctrl + Win, Right Alt, F6–F12). **Double-tap** for hands-free. Laptops with a **Copilot key**
  instead of a right Ctrl: Flow notices the key and offers **Ctrl + Win** or **Alt Gr** with one click.
- **The pill** (like the Mac): hover shows the dictation language (+ a ClipVault button), click = language menu, right
  click = everything (open Flow, hands-free, ClipVault, position, show/hide). **Drag it anywhere** – it snaps to 8 spots, is
  remembered per screen and stands upright at the left/right edge. Tray: *Pille immer anzeigen*, *Pille zurück nach unten Mitte*.
- Fast start: the mic stays open 60 s after a dictation (the next one starts instantly, incl. the 0.4 s before the key
  press); quiet laptop array mics are levelled before recognition; the log line shows speech length, level and mic start time.
- Polish rules ported 1:1 from the Mac app: self-corrections („… nein warte, am Freitag“), repeats, false starts, lists („erstens … zweitens …“, shopping lists, steps, to-dos), punctuation.
- Voice commands „neue Zeile“ / „neuer Absatz“ (“new line”, “new paragraph”), filler words („ähm“, „äh“) removed.
- **„Text dorthin, wo die Maus ist“** (*Text goes where the mouse is*, off by default): hold the key, speak, point at any
  window – on release the text lands there without clicking into it first. A blue frame **„Text kommt hierher“** (*Text goes
  here*) follows the mouse while you speak (can be switched off). Optional **„Danach automatisch abschicken (Enter)“** (*Send
  automatically afterwards*, off by default) – only in terminals, Claude Code and chat inputs, never in documents or the code editor.
- **Word learner – „Wort gelernt?“** (*Learned a word?*, on by default): change a dictated word in the field (e.g. „Klot“ →
  „Claude“) and the pill offers **„Ins Wörterbuch“** (with choices when ambiguous) or **„Nein“**. Works in text fields, Windows
  Terminal/conhost and Claude Code's input box (also after the message was sent). Grammar fixes (case at the word start,
  endings, „zur“ → „zu“) are ignored; password fields and password managers are never read.
- **Notetaker**: records meetings (microphone + system audio), transcribes them with speakers, imports audio/video files – all local.
- **Agent-Prompts** (new in 0.3.0): say **„Prompt: …“** and just talk – Flow turns the rambling dictation into a clear task for a
  coding agent (goal, context, task, acceptance criteria, rules, open questions). Your original is saved first. See [Agent-Prompts](#agent-prompts).
- Hub window: **Verlauf** (history with copy), **Notetaker**, **Agent-Prompts**, **Wörterbuch** (your words/replacements), **ClipVault** (clipboard history), **Einstellungen**.
- UI in German and English.

## Install (for friends)

1. Download `Flow-Setup-x.y.z.exe` from the [Releases page](https://github.com/leonschmidt020-bot/flow/releases) (or, for test builds, the
   `Flow-Setup-windows-x64` artifact of the latest GitHub Actions run).
2. Run it. The installer is not code-signed yet, so Windows SmartScreen may say *“Windows protected your PC”* →
   click **More info → Run anyway**. It installs per user (no admin rights) and starts Flow.
3. On first start Flow downloads the speech model once (~490 MB, from the official sherpa-onnx GitHub release). Progress is shown
   in the Flow window and in the little pill at the bottom of the screen. After that everything works offline.
4. If Windows asks for microphone access, allow it. If dictation stays silent: *Settings → Privacy & security → Microphone* →
   enable *Microphone access* **and** *Let desktop apps access your microphone* (the Flow settings page has a button for this).
5. Click into any text field, **hold Right Ctrl, speak, release**. Tap Right Ctrl twice quickly to dictate hands-free, press it again
   to finish, **Esc** cancels.

Flow lives in the system tray (pause, ClipVault, quit). Updates are checked on GitHub Releases and installed when you quit Flow
(can be switched off in the settings). Uninstall via *Settings → Apps*; your data in `%APPDATA%\Flow` is kept.

## Notetaker (meetings)

**Record:** *Aufnahme starten* in the Notetaker page, the tray menu, or **Ctrl + Alt + M** anywhere. Flow records two tracks: your
microphone (`ich.wav`) and the system audio – the other participants – via WASAPI loopback (`andere.wav`, Electron `getDisplayMedia`
with `audio: 'loopback'`; the video track that API always delivers is stopped immediately, no screen content is ever read). The pill
shows **„Meeting läuft · 12:03“** with a stop button; a live transcript appears in the hub while you talk.

**Call detection** (*Meetings erkennen*: Aus / **Nachfragen** (default) / Automatisch): like the Mac app, Flow watches which *known call
app* is using the microphone – on Windows via the privacy consent store
`HKCU\…\CapabilityAccessManager\ConsentStore\microphone` (`LastUsedTimeStop == 0` or `Start > Stop` = in use), read every 3 s with
advapi32 (koffi, no child process). Teams, Zoom, Webex, Slack, Discord, Skype, WhatsApp, Signal, Telegram, GoTo and browsers
(„Chrome (z. B. Google Meet)“) are recognised; window titles only improve the name („Teams · Wochenplanung“, „Google Meet“).
A card **„Microsoft Teams erkannt · Meeting aufnehmen?“** grows out of the pill; when the app releases the microphone Flow asks
**„Meeting vorbei?“** (and stops after 90 s without an answer; auto-started recordings stop by themselves). *Nachfragen* is the default
because it matches the Mac, only reads local registry values and never records without a click.

**After the meeting** (in the background, one job at a time): Silero VAD → ≤ 25 s chunks → **Parakeet** with token timestamps →
**speaker diarization** with sherpa-onnx (pyannote segmentation-3.0 + NVIDIA NeMo TitaNet-small embeddings, ~47 MB, downloaded on first
use from the official sherpa-onnx releases with size + sha256 check). Online calls: the system track is diarized („Sprecher 1/2…“),
your microphone is „Ich“ (echo of the others removed); in-person meetings and imported files: the single track is diarized.
Speakers can be renamed by clicking their name.

**Import:** drag an audio/video file (mp3, m4a, wav, mp4, mov, ogg, opus, flac, webm …) onto the Notetaker page or onto the pill, or use
*Audiodatei importieren*; progress shows on the pill („Audiodatei · 42 %“). The original is only referenced, never copied. Decoding:
WAV directly; otherwise **ffmpeg if installed** (setting, `PATH`, winget/scoop/choco locations – streams, any length/format), else
**Electron's built-in decoder** (mp3, AAC/m4a, mp4, ogg/opus, flac, webm; up to 400 MB). Flow does **not bundle ffmpeg**: the usual static
Windows builds (`ffmpeg-static`, BtbN "gpl") are GPL and ~80 MB – shipping one would add GPL source-offer obligations to every release
and double the installer; Electron's own LGPL ffmpeg already covers the common formats.

**Prompt für Agent:** rebuilds `<meeting>\Kontext-Paket\` (same layout as the Mac app 1.7.15): `transkript.md` – the *complete*
transcript with times and speakers, ending with „— Ende des Transkripts —“ – and `meeting.md` (overview, participants, summary, file
list, original audio path). The prompt (folder, every file with its full path, segment/word/line counts, „Lies zuerst transkript.md
KOMPLETT …“) goes to the clipboard – toast **„Prompt kopiert ✓“**.

**Summary (optional):** only if a local Claude Code CLI is installed (`claude.exe` / npm `claude.cmd`) – otherwise the button is not
shown. It runs without tools/MCP/session and sends the transcript to *your* Claude account, so *Automatisch zusammenfassen* is off by default.

**Retention:** meetings delete themselves after **3 days** (1/3/7/14/30 days or forever) unless **Behalten**. *Audio behalten* (on) keeps
the WAV tracks for *Neu auswerten*. A meeting whose `meeting.json` became unreadable falls back to `meeting.json.bak`; if both are broken
the folder is listed as damaged and never deleted automatically.

## Agent-Prompts

**Deutsch.** Sag am Anfang **„Prompt: …“**, **„Agent-Prompt …“**, **„Prompt für den Agenten / für Claude Code …“** oder **„Ich mache
jetzt einen Prompt …“** – oder am Ende **„… mach daraus einen Prompt“** – und erzähl einfach frei. Flow fügt dann nichts ein, sondern
baut einen klaren Auftrag (Ziel · Kontext · Aufgabe · Akzeptanzkriterien · Regeln · offene Punkte). Typische Verhörer („Promt“,
„Brompt“, „Agenten Prompt“) zählen mit, Sätze *über* Prompts („Der Prompt war zu lang“) nicht.

- **Dein Original geht nie verloren:** es liegt sofort als **„Diktat (Original)“** in der Zwischenablage, in ClipVault und im Verlauf –
  noch bevor gebaut wird. Abbrechen oder Fehler → die Karte bietet **„Original einfügen“** / **„Original kopieren“** / **„Nochmal“**.
- **Karte an der Pille:** Live-Text beim Schreiben, dann **„Dein Agent-Prompt ist fertig“** mit Vorschau, **Kopiert ✓ · Einfügen ·
  Ansehen** und dem Umschalter **Prompt | Original**. *Einfügen* schreibt ins Fenster, in das du diktiert hast (Enter danach nur mit
  „Danach automatisch abschicken“). **Esc** bricht das Bauen nur ab, wenn die Maus auf der Karte ist.
- **Langer Auftrag ohne „Prompt: …“?** Flow erkennt lange Aufträge an einen Agenten (VS Code, Cursor, Terminal, Claude …), fügt sie
  normal ein und fragt leise **„Daraus einen Agent-Prompt machen?“** – nur mit Claude-CLI.
- **Einstellungen › Agent-Prompts:** **An** (Standard) / **Nur auf Zuruf** / **Aus**. Die letzten 50 Prompts (mit Original) stehen
  unter **Agent-Prompts** im Hub.
- **Claude-CLI ist optional.** Mit deiner eigenen [Claude Code CLI](https://docs.claude.com/en/docs/claude-code) (`claude.exe` vom
  Installer oder `claude.cmd` über npm) formuliert Claude Sonnet (Aufwand low, Zeitlimit 45 s) den Prompt. Ohne sie baut Flow ihn
  **lokal nach Regeln** – nichts geht verloren, umformuliert wird nichts; die Karte sagt dann leise „Prompt · ohne KI“.
- **Datenschutz:** Text geht **nur** an Anthropic, wenn du „Prompt: …“ sagst oder auf „Prompt bauen“ klickst – und nur über **deine
  eigene** Claude-CLI (dein Konto; keine Werkzeuge, keine MCP-Server, keine gespeicherte Sitzung). Mitgeschickt werden das Diktat,
  der App-Name und – nur bei Entwickler-/Agenten-Apps – der Fenstertitel; nie die Zwischenablage. Das Protokoll enthält nur Modell,
  Aufwand, Wortzahlen und Zeiten, nie Text.

**English.** Start with **“Prompt: …”**, **“Agent prompt …”**, **“Prompt for Claude Code …”** or **“I'm going to make a prompt …”** – or
end with **“… turn this into a prompt”** – and just talk. Flow does not paste; it builds a clear task for a coding agent (goal ·
context · task · acceptance criteria · rules · open questions). Common mishearings count; sentences *about* prompts don't.

- **Your original is never lost:** it goes to the clipboard, ClipVault (“Diktat (Original)”) and the history *before* building.
  Cancelled or failed → **Paste original** / **Copy original** / **Try again**.
- **Card at the pill:** live text while it is written, then **“Your agent prompt is ready”** with a preview, **Copied ✓ · Paste ·
  View** and a **Prompt | Original** toggle. *Paste* goes into the window you dictated into (Enter only with “Send automatically
  afterwards”). **Esc** cancels building only while the mouse is over the card.
- **Long task without “Prompt: …”?** Flow spots long tasks aimed at an agent, pastes them as usual and quietly asks **“Turn this
  into an agent prompt?”** – only with the Claude CLI.
- **Settings › Agent prompts:** **On** (default) / **Only on request** / **Off**. The last 50 prompts (with originals) live on the
  hub page **Agent prompts**.
- **The Claude CLI is optional.** With your own Claude Code CLI (`claude.exe` from the installer or `claude.cmd` via npm), Claude
  Sonnet (effort low, 45 s limit) writes the prompt; without it Flow builds it **locally by rules** – nothing lost, nothing reworded.
- **Privacy:** text goes to Anthropic **only** when you say “Prompt: …” or click “Build prompt”, and only through **your own** Claude
  CLI (your account; no tools, no MCP servers, no stored session). Sent: the dictation, the app name and – for developer/agent
  apps only – the window title; never the clipboard. The log holds model, effort, word counts and times only, never text.

## Share with friends + error reports

ClipVault (Ctrl+Shift+V → settings → **Teilen & Sync**) can share a vault with several people – Windows and Mac mixed,
end-to-end encrypted through a Cloudflare worker that one of you runs (`mac/clipvault/sync-worker`).

- **Join an existing vault:** someone who is already in it clicks **Kopplungscode erzeugen** and sends you the code
  (`cvpair1.…`, privately, valid 15 min). You turn sync on, paste it into **Mit Code koppeln** – done; the address is in
  the code. Any member can invite, any number of devices.
- **Create a new vault:** worker URL + its `INIT_SECRET` (only needed for creating), then **Kopplungscode erzeugen**.
- **Error reports (off by default):** Settings → **Fehlerberichte** → *send error reports to the shared vault
  automatically*. Then Flow puts a short Markdown report into the shared vault when new errors show up in the log (at
  most every 30 min, bundled), once a day if there were errors or warnings, and whenever you click **Send now** (also in
  the tray menu). Contents: version, Windows build, CPU, hotkey, microphone name, model status, an automatic checklist
  (ok/problem) and the last 40 relevant log lines with your user name replaced by `<user>`. Never dictated text, never
  the clipboard, no files.
- **Format** (so other apps can recognise it): a shared item of kind `text`, `createdBy` = your sync name, and the text
  starts with the line `# Flow-Fehlerbericht`.

## Data

Everything is stored in `%APPDATA%\Flow` (`app.getPath('userData')`):

| file | content |
|---|---|
| `settings.json` (+ `.bak`) | settings incl. dictionary – atomic writes (temp + rename), last good copy as `.bak` |
| `history.json` (+ `.bak`) | dictation history (deleted after the retention period) |
| `models/` | speech models + Silero VAD + diarization models |
| `meetings/<id>/` | `meeting.json` (+ `.bak`, atomic), `ich.wav` / `andere.wav` (if *Audio behalten*), `Kontext-Paket/` |
| `meetings/settings.json` | notetaker settings |
| `prompts/` | Agent-Prompts: one `.md` per prompt (header, prompt, original), at most 50, atomic writes; unreadable files move to `prompts/defekt/` |
| `clipvault/` | ClipVault data (see `src/clipvault/`) |
| `logs/flow.log` | local log without dictated text (mouse target: app, method, extra ms – no text, no window titles) |

## Development

```bash
cd windows
npm ci
npm run lint          # eslint + tsc
npm test              # vitest: polish/lists parity with the Mac app, commands, dictionary, settings migration, store, hotkey, inserter, downloader …
npm run test:asr      # downloads Parakeet into .cache/models and transcribes test/fixtures/asr/*.wav, checks WER
npm run test:meeting  # + diarization models: imports test/fixtures/meeting/two_voices.wav (2 macOS voices), checks 2 speakers, turns, WER, package
npm run smoke:meeting # Electron end-to-end incl. m4a import (FLOW_NO_FFMPEG=1 forces Electron's decoder) + notetaker page screenshot
npm run fixtures:meeting  # regenerates the two-voice fixture with macOS `say` (macOS only)
FLOW_ASR_MODEL=whisper-turbo npm run test:asr
npm run build         # esbuild → dist/
npm run render        # offscreen PNGs of pill + hub states → .cache/render (no window is shown)
npm run smoke         # end-to-end: WAV → ASR → polish → (no-op paste) → history → hub screenshot, then quits
npm run dev           # starts the app with --dev --no-hotkey
npm run test:sync     # ClipVault sync against a local worker (wrangler dev; needs npm ci in ../mac/clipvault/sync-worker)
npm run dist:win      # NSIS installer → release/ (on Windows / CI)
npm run dist:win:local  # cross-build on macOS (fetches the win-x64 native prebuilds first; no wine needed)
```

Flags: `--no-hotkey` (never installs the global keyboard hook), `--hidden` (autostart), `--render-check=<dir>`, `--smoke=<wav>`.
Env: `FLOW_USER_DATA` (profile dir), `FLOW_MODEL_DIR`, `FLOW_MODEL_CACHE` (ASR test), `FLOW_DEBUG=1`, `FLOW_LOG_TEXT=1`.

On macOS the app runs for development only: no clipboard access (in-memory clipboard), no key injection, hotkey only without `--no-hotkey`.

### Architecture

```
src/
  core/        pure TypeScript, unit-tested
    textCleaner.ts   fillers, dictionary, voice commands, tidy()      (port of TextCleaner.swift)
    quickPolish.ts   self-corrections, repeats, false starts, „erstens …“ lists, punctuation (QuickPolish.swift)
    smartLists.ts    automatic lists per target app                     (SmartLists.swift)
    tagger.ts        lexicon/morphology POS tagger replacing Apple's NLTagger
    pipeline.ts      applyRules → QuickPolish (same order as the Mac app)
    wer.ts           word error rate
  asr/         sherpa-onnx wrapper (Parakeet/Whisper + Silero VAD), model manifest, resumable checksummed downloader
  main/        Electron main: dictation controller, mic (hidden AudioWorklet page), pill + hub windows, tray,
               hotkey (uiohook-napi → HoldToTalk state machine), insert (clipboard + SendInput via koffi), updater, store/history
  preload/     contextBridge APIs (pill, hub, mic)
  renderer/    pill (canvas), hub (vanilla TS), mic capture page + worklet
  shared/      settings schema + migration, i18n (de/en), hub state type
  clipvault/   ClipVault module (separate agent) – contract in src/clipvault/INTERFACE.md
  meeting/     Notetaker: controller (Electron-free), recorder + capture backend, chunking, diarizer, merge, package/prompt,
               store/retention, call detection (registry), decoder, Claude CLI, i18n; main.ts = Electron glue (IPC, Ctrl+Alt+M, tray)

  agentPrompt/  Agent-Prompts (port of mac/…/AgentPrompt): core.ts (triggers, detection, rule builder, gist), builder.ts
               (Claude → rules, system prompt), claudeCli.ts (find claude.exe/.cmd, stream-json, cmd.exe quoting), store.ts,
               flow.ts (Electron-free), testSet.ts (labelled cases); main/agentPrompt.ts = Electron glue, renderer/pill/apCard.ts = card

  core/mouseTarget.ts   mouse target rules: window filter, DPI/coordinate maths, click-allowed, auto-Enter list  (MouseTargetRules.swift)
  core/learner.ts       word learner rules: locate/anchor, Tracker, grammar vs. mishearing, suggestions          (CorrectionLearner.swift)
  core/terminalPrompt.ts  terminal rows → Claude Code input box / sent messages                                  (TerminalPrompt.swift)
  main/mouse/     MouseTarget orchestration (capture at release → foreground → a/c/b/d → paste → Enter), koffi layer, frame window
  main/learn/     CorrectionLearner service (watch ≤ 3 min, 1.5 s readings, finish on the next dictation)
  main/uia/       UI Automation client + flow-uia.ps1 helper (one long-lived powershell.exe, JSON lines)
```

### „Text dorthin, wo die Maus ist“ and the word learner (Windows)

*Mouse target.* Hotkey pressed → the frame follows the window under the mouse (~8 Hz). Hotkey **released** → that window
counts (`WindowFromPoint` → `GetAncestor(GA_ROOT)`; own, tool, click-through and cloaked windows are looked through, desktop/
taskbar/start menu mean „no target“). While speech recognition runs, UI Automation is asked what lies under the mouse. Before
pasting: already the foreground window → nothing to do (method 0). Otherwise `SetForegroundWindow` (right after our own hook saw
the key release) → `AttachThreadInput` to the foreground thread → ALT tap, each verified with `GetForegroundWindow`, ≤ 400 ms in
total. Then: a) text field under the mouse → UI Automation `SetFocus`; c) terminal/chat input → one click at the release point,
only if `WM_NCHITTEST` says `HTCLIENT` and UI Automation sees no button/link/tab there; b) otherwise the window's remembered
focus; d) failed → paste normally with a toast. Auto-Enter only after a confirmed paste and only in terminals, VS Code's terminal/
chat inputs, chat apps and browser tabs whose title is a web chat (ChatGPT, Claude, Gemini, WhatsApp Web …).

*Word learner.* After each paste Flow reads the focused element via UI Automation (value / text around the caret; Windows
Terminal and conhost: visible rows; VS Code & co.: xterm.js's accessibility rows) every 1.5 s for up to 3 minutes, and asks when the
same change stood for three readings or editing is over (sent, new dictation, text gone). Accepted pairs are stored as normal
dictionary replacements (Windows' recognisers take no vocabulary hints, so there is no „hint only“ entry as on the Mac).

*UI Automation helper.* `flow-uia.ps1` runs in one `powershell.exe` (hidden, started on first use, stopped after 5 idle
minutes) using .NET's `System.Windows.Automation` – no compiled binary, and a slow or hung app can never freeze Flow's main process
(requests time out and the helper is restarted). If PowerShell is blocked (Constrained Language Mode/AppLocker) both features fall
back to what works without it (no field focus, no learning).

*What only a real Windows PC can verify* (everything above is unit-tested with mocks; the native parts were written without
running on Windows): the koffi calls (`WindowFromPoint`, DWM cloaking/frame bounds, `SendMessageTimeout(WM_NCHITTEST)`,
`AttachThreadInput`, the ALT tap, `SendInput` mouse click); whether the foreground switch succeeds within 400 ms on Windows 10/11;
the helper start-up (execution policy, Add-Type, per-monitor DPI) and what Windows Terminal, conhost, VS Code (xterm rows only with
screen-reader support on), Chromium chat apps and Word expose through UI Automation; the frame position on mixed-DPI
multi-monitor setups.

Dictation: hotkey down → mic capture starts (16 kHz mono) → key up → VAD trims/chunks → Parakeet → fillers/dictionary/commands →
polish rules (list style depends on the foreground app: Word/Outlook `•`, Obsidian/VS Code Markdown, chat apps only from 4 items) →
clipboard saved → text written → `Ctrl+V` via `SendInput` → previous clipboard restored after ~300 ms (unless „Diktat bleibt in der Zwischenablage“).

Parity with the Mac app is tested against `test/fixtures/mac-golden.json`: the Mac app's own regression sets (`PolishCases`, `ListCases`,
5 target apps each) run through the Mac rules binary (`npm run golden:mac`, macOS only) – the TypeScript port must produce the identical output.

### Releases

The update/release source is configured in **one place**: `release.config.json` (`owner`/`repo`, currently a placeholder).
CI (`.github/workflows/windows.yml`) builds the installer on every push to `windows/**`; pushing a tag `v*` publishes it to GitHub Releases,
where electron-updater picks it up.

## Licenses

Flow: MIT. Third-party: sherpa-onnx (Apache-2.0), NVIDIA Parakeet TDT 0.6B v3 (CC-BY-4.0, downloaded at runtime), pyannote segmentation-3.0
(MIT, downloaded at runtime), NVIDIA NeMo TitaNet-small (CC-BY-4.0, downloaded at runtime), OpenAI Whisper (MIT),
Silero VAD (MIT), uiohook-napi (MIT), koffi (MIT), Electron (MIT), Instrument Serif font (SIL OFL 1.1, `resources/fonts/OFL.txt`).

Models are downloaded at runtime from this repo's release [„asr-models“](https://github.com/leonschmidt020-bot/flow/releases/tag/asr-models)
(unchanged copies of the sherpa-onnx assets, with sources and licenses), and from upstream sherpa-onnx only if that fails.
Size + sha256 are checked on every download (`src/asr/models.ts`). Upstream replaces assets now and then; the mirror does not.
