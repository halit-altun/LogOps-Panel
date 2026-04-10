# LogOps Panel

**LogOps Panel** is an [Obsidian](https://obsidian.md/) plugin that turns voice into structured notes inside your vault. Record audio, transcribe with Whisper, optionally refine with an LLM, and save or insert the result—without leaving Obsidian.

## Features

- **Voice capture** — Record from the ribbon, commands, or the floating status bar; pause, resume, and stop with live level feedback.
- **Transcription** — OpenAI Whisper API or **local whisper.cpp** (offline) when configured.
- **Refinement** — Optional GPT / OpenAI-compatible or **local LLM** pass to clean up and structure text; optional **RAG** uses vault embeddings for context-aware tone and content.
- **Vault integration** — Save as a new note, append to a daily note, or insert at the cursor; configurable folders and defaults.
- **Contextual linking** — Scan content and suggest or apply wikilinks; **Link Inspector** command for the active note.
- **Recording history** — Browse saved recordings, search, play back, and re-process.
- **Correction learning** — Learn from manual edits and apply high-confidence patterns over time (optional).
- **Q&A session mode** — Multi-speaker-oriented flow when enabled in settings.
- **MCP (optional)** — Connect Model Context Protocol servers for extra context during refinement (with a security acknowledgment in settings).
- **Technical formatting** — Optional pass to improve math, code, and symbols in transcriptions (LaTeX/Markdown-oriented).
- **Import** — Drag-and-drop audio into Obsidian or re-process vault audio files from the file menu.

## Requirements

- **Obsidian** desktop (`isDesktopOnly` — microphone and local tooling expect a desktop environment).
- **Minimum app version:** `0.15.0` (see `manifest.json`).
- For cloud transcription/refinement: an **OpenAI API key** (or a compatible base URL) configured in plugin settings.
- For **local Whisper**: whisper.cpp binary, model path, and optionally **ffmpeg** as described in settings.

## Installation (end users)

Install from Obsidian **Community plugins** by searching for **LogOps Panel**, or install manually:

1. Download the latest release (or build output: `main.js`, `manifest.json`, `styles.css`).
2. Create a folder `{vault}/.obsidian/plugins/logops-panel/`.
3. Place `main.js`, `manifest.json`, and `styles.css` in that folder.
4. Enable the plugin under **Settings → Community plugins**.

## Development

```bash
npm install
npm run dev    # watch build with Rollup
npm run build  # production bundle
```

TypeScript sources compile to `main.js` via Rollup (`rollup.config.js`). After a successful build, copy or symlink the plugin folder into a vault’s `.obsidian/plugins/logops-panel/` for live testing.

## Configuration

Open **Settings → LogOps Panel** to configure:

- API keys, provider (OpenAI vs custom base URL), models  
- Recording paths, silence detection, merge thresholds  
- RAG, embeddings, MCP servers  
- Whisper backend (cloud vs local), local LLM endpoints  
- Refinement, correction learning, Q&A export paths, and more  

On first run without an API key, an onboarding modal helps you set the essentials.

## Commands (examples)

- **Start voice recording**
- **LogOps Panel: Inspect contextual links in current note**
- **LogOps Panel: Browse recording history**

Additional actions appear in the ribbon and file menus for supported audio files.

## Project layout (high level)

| Area        | Role |
|------------|------|
| `main.ts`  | Plugin load, settings tab, service wiring |
| `services/`| Whisper, recording, RAG, MCP, vault ops, refinement, etc. |
| `ui/`      | Modals, status bar, toast, mic button |
| `styles.css` | Plugin UI styles (Obsidian-aware where possible) |

## License

This project is licensed under the **Business Source License 1.1** (`BUSL-1.1`). See the `LICENSE` file for terms and change date.

## Author

**Halit Altun** — [GitHub](https://github.com/halit-altun)
