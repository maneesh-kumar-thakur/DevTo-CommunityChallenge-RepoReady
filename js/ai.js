/**
 * ai.js
 * Handles prompt construction and API calls for Claude, OpenAI, and Gemini.
 */

'use strict';

import { AI_MAX_TOKENS } from './config.js';

/* ------------------------------------------------------------
   Prompt Builder
   ------------------------------------------------------------ */

/**
 * Build the structured prompt sent to the AI provider.
 * @param {string} owner
 * @param {string} repo
 * @param {object} data  Result from fetchRepoData()
 * @returns {string}
 */
export function buildPrompt(owner, repo, data) {
  const { repoData, readmeText, fileTree, pkgFile, pkgJson } = data;

  return `You are an expert developer onboarding assistant. Analyse this repository and produce a structured onboarding guide.

Repository: ${owner}/${repo}
Description: ${repoData.description || 'N/A'}
Stars: ${repoData.stargazers_count ?? 0} | Language: ${repoData.language || 'N/A'}

README (first 4000 chars):
${readmeText || 'Not available'}

File tree (sample, up to 120 files):
${fileTree.join('\n') || 'Not available'}

${pkgFile ? `${pkgFile}:\n${pkgJson}` : ''}

Respond ONLY with valid JSON in exactly this structure — no markdown fences, no extra keys:
{
  "summary":        "2-3 sentences explaining what this project does in plain English",
  "stack":          ["tech1", "tech2", "tech3"],
  "complexity":     { "level": "Beginner|Intermediate|Advanced", "reason": "one-line explanation why" },
  "prerequisites":  ["what a developer should already know, e.g. Node.js, TypeScript, Docker"],
  "onboarding_time":"rough time estimate to become productive, e.g. '~2–3 hours'",
  "gotchas":        ["things that commonly trip up newcomers to this codebase"],
  "demo_url":       "live demo URL from the README or description, or null if none found",
  "structure": [
    { "path": "src/",    "description": "what this folder contains" },
    { "path": "tests/",  "description": "what this folder contains" }
  ],
  "setup": [
    "Step 1 description",
    "Step 2 description"
  ],
  "contribute": [
    "Where to start reading",
    "Key files to understand first",
    "Suggested first contribution area"
  ]
}

Rules:
- Include 5–8 structure items, 4–6 setup steps, 3–5 contribute tips.
- Include 2–4 gotchas, 2–5 prerequisites (be specific — list actual technologies and versions).
- Be specific to this repository — avoid generic placeholder text.
- For demo_url: only include a valid URL clearly shown in the README or description; otherwise null.`;
}

/* ------------------------------------------------------------
   Provider adapters
   ------------------------------------------------------------ */

/**
 * @param {string} prompt
 * @param {string} apiKey
 * @param {string} model
 * @returns {Promise<string>} Raw text from the model
 */
async function callClaude(prompt, apiKey, model) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model,
      max_tokens: AI_MAX_TOKENS,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `Claude API error ${res.status}`);
  }

  const data = await res.json();
  return data.content[0].text;
}

/**
 * @param {string} prompt
 * @param {string} apiKey
 * @param {string} model
 * @returns {Promise<string>}
 */
async function callOpenAI(prompt, apiKey, model) {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      max_tokens: AI_MAX_TOKENS,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `OpenAI API error ${res.status}`);
  }

  const data = await res.json();
  return data.choices[0].message.content;
}

/**
 * @param {string} prompt
 * @param {string} apiKey
 * @param {string} model
 * @returns {Promise<string>}
 */
async function callGemini(prompt, apiKey, model) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { maxOutputTokens: AI_MAX_TOKENS },
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `Gemini API error ${res.status}`);
  }

  const data = await res.json();
  return data.candidates[0].content.parts[0].text;
}

/**
 * Mistral AI — OpenAI-compatible chat completions endpoint.
 * @param {string} prompt
 * @param {string} apiKey
 * @param {string} model
 * @returns {Promise<string>}
 */
async function callMistral(prompt, apiKey, model) {
  const res = await fetch('https://api.mistral.ai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type':  'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      max_tokens: AI_MAX_TOKENS,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Mistral API error ${res.status}`);
  }

  const data = await res.json();
  return data.choices[0].message.content;
}

/**
 * xAI Grok — OpenAI-compatible chat completions endpoint.
 * @param {string} prompt
 * @param {string} apiKey
 * @param {string} model
 * @returns {Promise<string>}
 */
async function callXAI(prompt, apiKey, model) {
  const res = await fetch('https://api.x.ai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type':  'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      max_tokens: AI_MAX_TOKENS,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `xAI API error ${res.status}`);
  }

  const data = await res.json();
  return data.choices[0].message.content;
}

/* ------------------------------------------------------------
   Public API
   ------------------------------------------------------------ */

/**
 * Send a prompt to the selected AI provider and return the raw text response.
 * @param {'claude'|'openai'|'gemini'} provider
 * @param {string} prompt
 * @param {string} apiKey
 * @param {string} model
 * @returns {Promise<string>}
 */
/**
 * Groq — OpenAI-compatible. Free tier available, extremely fast.
 * @param {string} prompt
 * @param {string} apiKey
 * @param {string} model
 * @returns {Promise<string>}
 */
async function callGroq(prompt, apiKey, model) {
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type':  'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      max_tokens: AI_MAX_TOKENS,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `Groq API error ${res.status}`);
  }

  const data = await res.json();
  return data.choices[0].message.content;
}

/**
 * Ollama — runs locally, no API key required.
 * Requires `ollama serve` running on the user’s machine.
 * @param {string} prompt
 * @param {string} _apiKey  Unused — Ollama needs no authentication.
 * @param {string} model
 * @returns {Promise<string>}
 */
async function callOllama(prompt, _apiKey, model) {
  const res = await fetch('http://localhost:11434/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      max_tokens: AI_MAX_TOKENS,
      messages: [{ role: 'user', content: prompt }],
    }),
  }).catch(() => {
    throw new Error('Cannot reach Ollama. Make sure it is running: ollama serve');
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const msg = err.error?.message || `Ollama error ${res.status}`;
    throw new Error(msg.includes('model') ? `${msg} — pull it first: ollama pull ${model}` : msg);
  }

  const data = await res.json();
  return data.choices[0].message.content;
}

export async function callAI(provider, prompt, apiKey, model) {
  switch (provider) {
    case 'claude':  return callClaude(prompt, apiKey, model);
    case 'openai':  return callOpenAI(prompt, apiKey, model);
    case 'gemini':  return callGemini(prompt, apiKey, model);
    case 'mistral': return callMistral(prompt, apiKey, model);
    case 'xai':     return callXAI(prompt, apiKey, model);
    case 'groq':    return callGroq(prompt, apiKey, model);
    case 'ollama':  return callOllama(prompt, apiKey, model);
    default: throw new Error(`Unknown AI provider: ${provider}`);
  }
}

/**
 * Parse the JSON object from an AI text response.
 * Handles cases where the model wraps the JSON in markdown code fences.
 * @param {string} text
 * @returns {object}
 */
export function parseAIResponse(text) {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error('AI returned an unexpected format. Please try again.');
  return JSON.parse(match[0]);
}
