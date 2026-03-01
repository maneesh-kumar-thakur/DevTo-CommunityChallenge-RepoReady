# RepoReady 🚀

> **Instant AI-powered onboarding guides for any GitHub, GitLab, or Bitbucket repository.**

[![DEV Weekend Challenge](https://img.shields.io/badge/DEV-Weekend%20Challenge%202026-00ff88?style=flat-square)](https://dev.to/challenges/weekend-2026-02-28)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)
[![No dependencies](https://img.shields.io/badge/dependencies-none-green?style=flat-square)]()
[![Works with Claude · OpenAI · Gemini · Mistral · xAI](https://img.shields.io/badge/AI-Claude%20%7C%20OpenAI%20%7C%20Gemini%20%7C%20Mistral%20%7C%20xAI-purple?style=flat-square)]()

---

## What is RepoReady?

Every developer knows the feeling: you open a new repository, stare at hundreds of files, and have no idea where to start. README files are often outdated, setup instructions are missing, and the architecture is a mystery.

**RepoReady** solves this. Paste any public (or private) repo URL from GitHub, GitLab, or Bitbucket — choose your AI provider — and get an instant structured onboarding guide covering:

- 💡 **What the project does** — plain English, no jargon
- 🧩 **Tech stack breakdown** — every language, framework, and key dependency explained
- 🗂️ **Folder structure explained** — what each directory is responsible for
- 🚀 **How to get started** — step-by-step setup extracted from the repo itself
- 🏁 **Where to start contributing** — suggested entry points and first files to read

No installation. No backend. No data stored. Just open the HTML file and go.

---

## Features

| # | Feature | Details |
|---|---|---|
| 1 | **Multi-provider AI** | Claude (Anthropic), OpenAI GPT, Google Gemini, Mistral AI, xAI Grok — your choice |
| 2 | **Model selector** | Pick the exact model per provider (fast vs. capable) |
| 3 | **Multi-platform Git support** | GitHub, GitLab, and Bitbucket — all supported |
| 4 | **Git token input** | Optional PAT for private repos & higher rate limits (GitHub: 60 → 5,000 req/hr) |
| 5 | **Package manifest detection** | Auto-fetches package.json, pyproject.toml, Cargo.toml, go.mod, pom.xml |
| 6 | **5-section onboarding guide** | Summary, Stack, Folder Structure, Setup Steps, Where to Contribute |
| 7 | **Export as Markdown** | Download a clean `.md` onboarding file — `owner-repo-onboarding.md` |
| 8 | **Shareable links** | Copy a URL pre-filled with the repo — share with teammates |
| 9 | **Auto-load from shared link** | Opening a shared link auto-fills the repo URL with a visual hint |
| 10 | **Zero backend / privacy first** | 100% client-side — no server, no data collection, no signup |
| 11 | **Loading states + error handling** | Per-step loading text, clear error messages for rate limits / 404s |

---

## Demo

```
1. Open index.html in any browser
2. Select your AI provider and paste your API key
3. (Optional) Add a Git token for private repos or higher rate limits
4. Enter a repo URL — GitHub, GitLab, or Bitbucket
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
git clone https://github.com/Maneesh-Relanto/repoready
cd repoready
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

### Option 4: GitHub Pages

```bash
git clone https://github.com/Maneesh-Relanto/repoready
cd repoready
# Enable Pages: repo Settings → Pages → main branch → / (root)
```

---

## Shareable Links

After analyzing a repo, click **🔗 Copy Share Link**. This copies a URL like:

```
https://maneesh-relanto.github.io/repoready/?repo=https://github.com/facebook/react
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

## Rate Limits

| Platform | Unauthenticated | With Token |
|---|---|---|
| GitHub | 60 req/hr | 5,000 req/hr |
| GitLab | 500 req/hr | 2,000 req/hr |
| Bitbucket | Limited | Standard account limits |

---

## Project Structure

```
repoready/
├── index.html          # Entry point — HTML shell + layout
├── css/
│   └── styles.css      # Design tokens, layout, animations
├── js/
│   ├── app.js          # Main entry — wires git.js, ai.js, ui.js
│   ├── ai.js           # Claude, OpenAI, Gemini API adapters
│   ├── git.js          # GitHub, GitLab, Bitbucket data fetchers
│   ├── ui.js           # DOM rendering, export, shareable links
│   └── config.js       # Centralised constants (models, limits, hints)
├── README.md           # This file
└── LICENSE             # MIT License
```

Zero npm dependencies, no build step. ES modules loaded natively in the browser.

---

## Limitations

- File tree capped at 120 files to stay within AI context limits
- README truncated to 4,000 characters for the same reason
- Bitbucket doesn't expose star counts publicly — shown as 0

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
