# RepoReady 🚀

> **Instant AI-powered onboarding guides for any GitHub, GitLab, or Bitbucket repository.**

[![Live Demo](https://img.shields.io/badge/demo-live%20on%20GitHub%20Pages-blue?style=flat-square)](https://maneesh-kumar-thakur.github.io/DevTo-CommunityChallenge-RepoReady/)
[![DEV Weekend Challenge](https://img.shields.io/badge/DEV-Weekend%20Challenge%202026-1a7f37?style=flat-square)](https://dev.to/challenges/weekend-2026-02-28)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)
[![No dependencies](https://img.shields.io/badge/dependencies-none-green?style=flat-square)]()
[![Zero backend](https://img.shields.io/badge/backend-none-green?style=flat-square)]()
[![Privacy first](https://img.shields.io/badge/privacy-API%20keys%20never%20stored-1a7f37?style=flat-square)]()
[![Works with 7 AI providers](https://img.shields.io/badge/AI-Claude%20%7C%20OpenAI%20%7C%20Gemini%20%7C%20Mistral%20%7C%20xAI%20%7C%20Groq%20%7C%20Ollama-purple?style=flat-square)]()
[![Git platforms](https://img.shields.io/badge/Git-GitHub%20%7C%20GitLab%20%7C%20Bitbucket-orange?style=flat-square)]()
[![Client side only](https://img.shields.io/badge/runs%20in-browser%20only-blue?style=flat-square)]()

---

## What is RepoReady?

Every developer knows the feeling: you open a new repository, stare at hundreds of files, and have no idea where to start. README files are often outdated, setup instructions are missing, and the architecture is a mystery.

**RepoReady** solves this. Paste any public (or private) repo URL from GitHub, GitLab, or Bitbucket — choose your AI provider — and get an instant structured onboarding guide covering:

- 💡 **What the project does** — plain English, no jargon
- 🧩 **Tech stack breakdown** — every language, framework, and key dependency explained
- 🗂️ **Folder structure explained** — what each directory is responsible for
- 🚀 **How to get started** — step-by-step setup extracted from the repo itself
- 🏁 **Where to start contributing** — suggested entry points and first files to read

No installation. No backend. No signup. API keys never stored. Just open the HTML file and go.

---

## Features

| # | Feature | Details |
|---|---|---|
| 1 | **Multi-provider AI** | Claude (Anthropic), OpenAI GPT, Google Gemini, Mistral AI, xAI Grok, Groq (free), Ollama (local) — 7 providers, your choice |
| 2 | **Model selector** | Pick the exact model per provider (fast vs. capable) |
| 3 | **Multi-platform Git support** | GitHub, GitLab, and Bitbucket — all supported |
| 4 | **Auto-detect platform from URL** | Paste the repo URL — the correct Git provider tab switches automatically |
| 5 | **Git token input** | Optional PAT for private repos & higher rate limits (GitHub: 60 → 5,000 req/hr) |
| 6 | **Package manifest detection** | Auto-fetches package.json, pyproject.toml, Cargo.toml, go.mod, pom.xml |
| 7 | **Rich onboarding guide** | Quick Snapshot (complexity, prerequisites, estimated onboarding time, gotchas, demo URL) + 5 sections: Summary, Stack, Folder Structure, Setup Steps, Where to Contribute |
| 8 | **Export as Markdown** | Download a clean `.md` onboarding file — `owner-repo-onboarding.md` |
| 9 | **Shareable links** | Copy a URL pre-filled with the repo — share with teammates |
| 10 | **Auto-load from shared link** | Opening a shared link auto-fills the repo URL and detects the platform |
| 11 | **Recent repos history** | Last 20 analyzed repos saved locally as one-click chips (results cached — no repeat API call needed) |
| 12 | **Zero backend / privacy first** | 100% client-side — no server, no data collection, no signup, API keys never stored |
| 13 | **Loading states + error handling** | Per-step loading text, clear error messages for rate limits / 404s |

---

## Demo

```
1. Open the app (locally or deployed)
2. Select your AI provider and paste your API key
3. Paste any repo URL — GitHub, GitLab, or Bitbucket
   └ The correct Git provider tab switches automatically
4. (Optional) Add a Git token for private repos or higher rate limits
5. Click Analyze →
6. Get your onboarding guide in seconds
7. Export as Markdown or copy a shareable link
```

---

## Supported AI Providers

### Anthropic Claude
| Model | Notes |
|---|---|
| `claude-sonnet-4-6` | Recommended — best balance of speed and quality |
| `claude-opus-4-6` | Most capable, slower |
| `claude-haiku-4-5-20251001` | Fastest, great for quick analysis |

Get your key: https://console.anthropic.com

### OpenAI
| Model | Notes |
|---|---|
| `gpt-4o` | Recommended |
| `gpt-4o-mini` | Faster, lower cost |
| `gpt-4-turbo` | High quality |

Get your key: https://platform.openai.com/api-keys

### Google Gemini
| Model | Notes |
|---|---|
| `gemini-2.0-flash` | Recommended — fast and capable |
| `gemini-2.0-flash-lite` | Fastest |
| `gemini-1.5-pro` | High quality |

Get your key: https://aistudio.google.com/apikey

### Mistral AI
| Model | Notes |
|---|---|
| `mistral-large-latest` | Recommended — most capable |
| `mistral-small-latest` | Faster, lower cost |
| `codestral-latest` | Code-focused model |

Get your key: https://console.mistral.ai

### xAI Grok
| Model | Notes |
|---|---|
| `grok-3` | Recommended — latest and most capable |
| `grok-3-fast` | Faster variant |
| `grok-2-1212` | Previous generation |

Get your key: https://console.x.ai

### Groq 🆓 (free tier)
| Model | Notes |
|---|---|
| `llama-3.3-70b-versatile` | Recommended — best quality on Groq |
| `llama-3.1-8b-instant` | Fastest — great for quick analysis |
| `mixtral-8x7b-32768` | Large context window |
| `gemma2-9b-it` | Google's Gemma 2 via Groq |

Free tier available — no credit card required.
Get your key: https://console.groq.com

### Ollama 🏠 (local, no API key)
| Model | Notes |
|---|---|
| `llama3.2` | Recommended — good balance of speed and quality |
| `llama3.1` | Larger, more capable |
| `mistral` | Fast Mistral 7B locally |
| `codellama` | Code-focused model |
| `phi4` | Lightweight Microsoft model |

Runs entirely on your machine — no API key, no cost, no data leaves your device.
Requires [Ollama](https://ollama.com) installed and running (`ollama serve`).

---

## Supported Git Platforms

### GitHub 🐙
- Public repos: works out of the box (60 req/hr unauthenticated)
- Private repos + higher limits: add a Personal Access Token
- Token: GitHub → Settings → Developer settings → Personal access tokens (no scopes for public; add `repo` for private)

### GitLab 🦊
- Public repos: works out of the box
- Private repos: add a GitLab PAT with `api` scope
- Token: GitLab → User Settings → Access Tokens

### Bitbucket 🪣
- Public repos: works out of the box
- Private repos: add an App Password as `username:app_password`
- Token: Bitbucket → Personal settings → App passwords → Repositories: Read

---

## How It Works

```
User Input (Repo URL + AI API Key)
        │
        ▼
┌───────────────────────────────────┐
│   Detect platform from URL        │
│   github.com / gitlab.com /       │
│   bitbucket.org                   │
└───────────────────────────────────┘
        │
        ▼
┌───────────────────────────────────┐
│   Platform API call               │
│  • Repo metadata                  │
│  • README (up to 4000 chars)      │
│  • File tree (up to 120 files)    │
│  • Package manifest               │
│    (package.json / pyproject.toml │
│     / Cargo.toml / go.mod /       │
│     pom.xml)                      │
└───────────────────────────────────┘
        │
        ▼
┌───────────────────────────────────┐
│   Structured prompt → AI provider │
│   Returns JSON with 5 sections    │
└───────────────────────────────────┘
        │
        ▼
┌───────────────────────────────────┐
│   Rendered Onboarding Guide       │
│   + Export as Markdown            │
│   + Copy Shareable Link           │
└───────────────────────────────────┘
```

---

## Getting Started

### Option 1: Open locally (simplest)

```bash
git clone https://github.com/maneesh-kumar-thakur/DevTo-CommunityChallenge-RepoReady
cd DevTo-CommunityChallenge-RepoReady
```

Because the project uses ES modules (`<script type="module">`), you need a local HTTP server — browsers block ES module imports over `file://`:

```bash
# Python (built-in, no install needed)
python -m http.server 8080
# then open http://localhost:8080

# Node (if you have it)
npx serve .

# VS Code: use the Live Server extension (right-click index.html → Open with Live Server)
```

### Option 2: Deploy to Vercel

```bash
npm i -g vercel
vercel --prod
```

### Option 3: Deploy to Netlify

Drag and drop the project folder into https://app.netlify.com/drop — done in 30 seconds.

### Option 4: GitHub Pages ✅ (already live)

This repo is already deployed at:
```
https://maneesh-kumar-thakur.github.io/DevTo-CommunityChallenge-RepoReady/
```
To self-host your own fork: repo Settings → Pages → Branch: `master` → folder: `/ (root)` → Save.

---

## Shareable Links

After analyzing a repo, click **🔗 Copy Share Link**. This copies a URL like:

```
https://maneesh-kumar-thakur.github.io/DevTo-CommunityChallenge-RepoReady/?repo=https://github.com/facebook/react
```

Anyone opening that link gets the repo pre-filled. They just add their own API key and click Analyze. **API keys are never included in the URL** for security.

---

## Exporting as Markdown

After analysis, click **⬇ Export as Markdown** to download `owner-repo-onboarding.md`. The file includes all 5 sections in clean Markdown — ready to commit to the repo, add to Notion, or share with your team.

```markdown
# facebook/react — Onboarding Guide
> Generated by RepoReady · March 1, 2026

## 💡 What This Project Does
## 🧩 Tech Stack
## 🗂️ Folder Structure
## 🚀 How To Get Started
## 🏁 Where To Start Contributing
```

---

## 🔒 Privacy & Security

Privacy and security are first-class pillars of RepoReady — not an afterthought.

### Your API keys are never stored or transmitted beyond the AI provider

| What happens to your key | Details |
|---|---|
| Entered into a `type="password"` field | Never visible in plain text in the UI |
| Read into a local JS variable | Only during the single API call |
| Sent only to your chosen AI provider | Directly from your browser — nowhere else |
| Never written to `localStorage` | Cleared the moment the function returns |
| Never included in shareable links | Share URLs contain only the repo URL (`?repo=...`) |
| Never sent to any backend | There is no backend |
| Never logged or tracked | No analytics, no telemetry, no error reporting services |

### What IS stored locally (localStorage)

Only the `repoready_history` key is written to `localStorage`. Each entry contains:

```json
[
  {
    "owner": "facebook",
    "repo": "react",
    "url": "https://github.com/facebook/react",
    "provider": "groq",
    "model": "llama-3.3-70b-versatile",
    "parsed": { "...full analysis result..." },
    "ts": 1234567890
  }
]
```

The full analysis result (`parsed`) is intentionally cached so that re-opening a recent repo does not trigger a new API call. **No API keys. No Git tokens.** Those are never written to `localStorage` under any circumstances. You can wipe the entire history at any time with the **✕ Clear** button.

### Git tokens follow the same rules

Your optional Git PAT is handled identically — read at call time, sent to the platform API (GitHub/GitLab/Bitbucket), never stored.

### Zero-backend architecture

Because there is no server, there is no surface area for a data breach. Every computation happens inside your browser tab. When you close the tab, everything is gone.

> **TL;DR** — RepoReady is a static HTML/CSS/JS file. It has no server, no database, no telemetry, and no ability to retain anything about you or your keys.

---

## API Rate Limits

| Platform | Unauthenticated | With token |
|---|---|---|
| GitHub | 60 req/hr | 5,000 req/hr |
| GitLab | 500 req/hr | 2,000 req/hr |
| Bitbucket | Limited | Standard account limits |

---

## Project Structure

```
repoready/
├── index.html          # Entry point — HTML shell + layout
├── package.json        # Declares ESM + npm test script (Node ≥ 18)
├── css/
│   └── styles.css      # Design tokens, layout, animations
├── js/
│   ├── app.js          # Main entry — wires git.js, ai.js, ui.js
│   ├── ai.js           # Claude, OpenAI, Gemini, Mistral, xAI, Groq, Ollama adapters
│   ├── git.js          # GitHub, GitLab, Bitbucket data fetchers
│   ├── ui.js           # DOM rendering, export, history, shareable links
│   └── config.js       # Centralised constants (models, limits, hints)
├── tests/
│   ├── git.test.js     # Unit tests — parseRepoUrl (17 cases)
│   ├── ai.test.js      # Unit tests — parseAIResponse + buildPrompt (16 cases)
│   └── history.test.js # Unit tests — saveToHistory, getCachedResult, clearHistory (12 cases)
├── confidential/       # ⚠️ gitignored — store your API keys here locally
├── README.md           # This file
└── LICENSE             # MIT License
```

Zero npm dependencies, no build step. ES modules loaded natively in the browser.
Unit tests use Node's built-in `node:test` runner — run with `npm test`.

---

## Limitations

- File tree capped at 120 files to stay within AI context limits
- README truncated to 4,000 characters for the same reason
- Bitbucket doesn't expose star counts publicly — shown as 0
- Bitbucket file tree is fetched two levels deep (root + one level of subdirectories); deeply nested files may not appear
- Gemini places the API key in the URL query string (Google's own API design) — it will appear in Google's server logs on their side

---

## Contributing

1. Fork the repo
2. Clone it and run a local server (`python -m http.server 8080` or VS Code Live Server)
3. Make your changes across the relevant files in `js/` or `css/`
4. Open a PR

Please keep the zero-dependency philosophy — no bundlers, no frameworks, no `node_modules`.

---

## License

MIT — do whatever you want with it.

---

## Acknowledgements

Built for the [DEV Weekend Challenge: Community](https://dev.to/challenges/weekend-2026-02-28).

Dedicated to every developer who has ever opened a new repo and thought *"where do I even start?"*
