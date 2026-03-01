/**
 * config.js
 * Centralised configuration for AI providers, models, and Git platforms.
 */

'use strict';

/** @type {Record<string, Array<{value: string, label: string}>>} */
export const AI_MODELS = {
  claude: [
    { value: 'claude-sonnet-4-6',         label: 'claude-sonnet-4-6 (recommended)' },
    { value: 'claude-opus-4-6',            label: 'claude-opus-4-6' },
    { value: 'claude-haiku-4-5-20251001',  label: 'claude-haiku-4-5-20251001 (fast)' },
  ],
  openai: [
    { value: 'gpt-4o',       label: 'gpt-4o (recommended)' },
    { value: 'gpt-4o-mini',  label: 'gpt-4o-mini (fast)' },
    { value: 'gpt-4-turbo',  label: 'gpt-4-turbo' },
  ],
  gemini: [
    { value: 'gemini-2.0-flash',      label: 'gemini-2.0-flash (recommended)' },
    { value: 'gemini-2.0-flash-lite', label: 'gemini-2.0-flash-lite (fast)' },
    { value: 'gemini-1.5-pro',        label: 'gemini-1.5-pro' },
  ],
  mistral: [
    { value: 'mistral-large-latest', label: 'mistral-large-latest (recommended)' },
    { value: 'mistral-small-latest', label: 'mistral-small-latest (fast)' },
    { value: 'codestral-latest',     label: 'codestral-latest (code-focused)' },
  ],
  xai: [
    { value: 'grok-3',      label: 'grok-3 (recommended)' },
    { value: 'grok-3-fast', label: 'grok-3-fast (fast)' },
    { value: 'grok-2-1212', label: 'grok-2-1212' },
  ],
  groq: [
    { value: 'llama-3.3-70b-versatile',  label: 'llama-3.3-70b-versatile (recommended)' },
    { value: 'llama-3.1-8b-instant',     label: 'llama-3.1-8b-instant (fastest)' },
    { value: 'mixtral-8x7b-32768',       label: 'mixtral-8x7b-32768' },
    { value: 'gemma2-9b-it',             label: 'gemma2-9b-it' },
  ],
  ollama: [
    { value: 'llama3.2',   label: 'llama3.2 (recommended)' },
    { value: 'llama3.1',   label: 'llama3.1' },
    { value: 'mistral',    label: 'mistral' },
    { value: 'codellama',  label: 'codellama (code-focused)' },
    { value: 'phi4',       label: 'phi4 (lightweight)' },
  ],
};

/** @type {Record<string, string>} */
export const AI_KEY_PLACEHOLDERS = {
  claude:  'sk-ant-...',
  openai:  'sk-...',
  gemini:  'AIza...',
  mistral: 'your-mistral-api-key',
  xai:     'xai-...',
  groq:    'gsk_...  (free at console.groq.com)',
  ollama:  '',
};

/**
 * Providers that do not require an API key.
 * The key input is hidden when these are active.
 */
export const AI_NO_KEY_PROVIDERS = new Set(['ollama']);

/** Per-provider hint shown below the API key input. */
export const AI_KEY_HINTS = {
  default: '🔒 Your key stays in this browser tab and is never stored or sent anywhere except the AI provider’s API.',
  groq:    '🆓 Groq is free — sign up at console.groq.com, no credit card required. Extremely fast inference.',
  ollama:  '🏠 Ollama runs models locally on your machine — no API key, no cost, no data leaves your device. Run <code>ollama serve</code> before analyzing.',
};

/** @type {Record<string, string>} */
export const GIT_TOKEN_HINTS = {
  github:    '🐙 GitHub: Settings → Developer settings → Personal access tokens. Without token: 60 req/hr. With token: 5,000 req/hr.',
  gitlab:    '🦊 GitLab: User Settings → Access Tokens → Select api scope. Enables private repo access.',
  bitbucket: '🪣 Bitbucket: Personal settings → App passwords → Repositories: Read. Format: username:app_password',
};

/** @type {Record<string, string>} */
export const GIT_TOKEN_PLACEHOLDERS = {
  github:    'ghp_... (optional)',
  gitlab:    'glpat-... (optional)',
  bitbucket: 'username:app_password (optional)',
};

/** @type {Record<string, string>} */
export const GIT_URL_PLACEHOLDERS = {
  github:    'https://github.com/owner/repo',
  gitlab:    'https://gitlab.com/owner/repo',
  bitbucket: 'https://bitbucket.org/owner/repo',
};

/** @type {Record<string, string>} */
export const PLATFORM_ICONS = {
  github:    '🐙',
  gitlab:    '🦊',
  bitbucket: '🪣',
};

/** Package manifest filenames to look for, in priority order. */
export const MANIFEST_FILES = [
  'package.json',
  'pyproject.toml',
  'Cargo.toml',
  'go.mod',
  'pom.xml',
];

/** Max characters of README to include in the AI prompt. */
export const README_MAX_CHARS = 4000;

/** Max files from the repo tree to include in the AI prompt. */
export const FILE_TREE_MAX = 120;

/** Max characters from the package manifest to include. */
export const MANIFEST_MAX_CHARS = 2000;

/** Max tokens to request from the AI provider. */
export const AI_MAX_TOKENS = 4096;
