/**
 * ui.js
 * DOM rendering, UI state helpers, export as Markdown, and shareable links.
 */

'use strict';

import { AI_MODELS, AI_KEY_PLACEHOLDERS, AI_NO_KEY_PROVIDERS, AI_KEY_HINTS, GIT_TOKEN_HINTS, GIT_TOKEN_PLACEHOLDERS, GIT_URL_PLACEHOLDERS, PLATFORM_ICONS } from './config.js';

/* ------------------------------------------------------------
   Module state
   ------------------------------------------------------------ */

/** @type {{owner: string, repo: string, url: string, parsed: object}|null} */
let lastResult = null;

/* ------------------------------------------------------------
   Provider / Tab switching
   ------------------------------------------------------------ */

/**
 * Switch the active AI provider tab and update model selector + key placeholder.
 * @param {string} provider
 * @param {HTMLElement} el  The clicked tab element
 */
export function selectAIProvider(provider, el) {
  document.querySelectorAll('.ai-provider-tabs .provider-tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');

  const sel = document.getElementById('modelSelect');
  sel.innerHTML = (AI_MODELS[provider] || [])
    .map(m => `<option value="${m.value}">${m.label}</option>`)
    .join('');

  const noKey      = AI_NO_KEY_PROVIDERS.has(provider);
  const apiKeyEl   = document.getElementById('apiKey');
  const apiKeyWrap = document.getElementById('apiKeyWrapper');
  const hintEl     = document.getElementById('aiKeyHint');

  if (apiKeyWrap) apiKeyWrap.style.display = noKey ? 'none' : '';
  if (apiKeyEl) {
    apiKeyEl.placeholder = AI_KEY_PLACEHOLDERS[provider] ?? 'API key...';
    apiKeyEl.disabled    = noKey;
    if (noKey) apiKeyEl.value = '';
  }
  if (hintEl) {
    hintEl.innerHTML = AI_KEY_HINTS[provider] ?? AI_KEY_HINTS.default;
  }
}

/**
 * Switch the active Git provider tab and update token hint + placeholder.
 * Can be called programmatically (no el) or from an onclick handler (with el).
 * @param {string} provider
 * @param {HTMLElement|null} [el]  The clicked tab element, or null for auto-switch
 */
export function selectGitProvider(provider, el = null) {
  document.querySelectorAll('#gitProviderTabs .provider-tab').forEach(t => t.classList.remove('active'));
  const target = el ?? document.querySelector(`#gitProviderTabs [data-provider="${provider}"]`);
  if (target) target.classList.add('active');

  document.getElementById('gitTokenHint').textContent = GIT_TOKEN_HINTS[provider] ?? '';
  document.getElementById('gitToken').placeholder     = GIT_TOKEN_PLACEHOLDERS[provider] ?? '';
  document.getElementById('repoUrl').placeholder      = GIT_URL_PLACEHOLDERS[provider] ?? '';
}

/**
 * Detect the Git platform from a URL and auto-switch the provider tab + badge.
 * Called on every keystroke in the repo URL input.
 * @param {string} url
 */
export function autoSelectGitProvider(url) {
  let platform = null;
  if (/github\.com/i.test(url))     platform = 'github';
  else if (/gitlab\.com/i.test(url))     platform = 'gitlab';
  else if (/bitbucket\.org/i.test(url))  platform = 'bitbucket';

  const badge = document.getElementById('detectedPlatform');
  if (badge) {
    if (platform) {
      const icons = { github: '🐙', gitlab: '🦊', bitbucket: '🪣' };
      const names = { github: 'GitHub', gitlab: 'GitLab', bitbucket: 'Bitbucket' };
      badge.textContent    = `${icons[platform]} ${names[platform]} detected`;
      badge.style.display  = 'inline-flex';
    } else {
      badge.style.display  = 'none';
    }
  }

  if (platform) selectGitProvider(platform);
}

/* ------------------------------------------------------------
   Loading & error states
   ------------------------------------------------------------ */

/**
 * Show the loading indicator with a status message.
 * @param {string} message
 */
export function showLoading(message) {
  document.getElementById('loadingText').innerHTML = `${message}<span class="cursor"></span>`;
  document.getElementById('loading').style.display = 'block';
}

/** Hide the loading indicator. */
export function hideLoading() {
  document.getElementById('loading').style.display = 'none';
}

/**
 * Show an error message banner.
 * @param {string} message
 */
export function showError(message) {
  const el = document.getElementById('error');
  el.textContent = `⚠ ${message}`;
  el.style.display = 'block';
}

/** Hide the error banner. */
export function hideError() {
  document.getElementById('error').style.display = 'none';
}

/* ------------------------------------------------------------
   Results rendering
   ------------------------------------------------------------ */

/**
 * Render the full onboarding guide into the results panel.
 * @param {string} owner
 * @param {string} repo
 * @param {string} url
 * @param {object} parsed  The structured JSON from the AI
 */
export function renderResults(owner, repo, url, parsed) {
  lastResult = { owner, repo, url, parsed };

  let platform;
  if (url.includes('gitlab'))          platform = 'gitlab';
  else if (url.includes('bitbucket'))  platform = 'bitbucket';
  else                                 platform = 'github';
  document.querySelector('.repo-icon').textContent     = PLATFORM_ICONS[platform] ?? '📦';
  document.getElementById('resultRepoName').textContent = `${owner}/${repo}`;
  document.getElementById('resultRepoUrl').textContent  = url;

  _renderHeroCard(parsed);
  _renderSummary(parsed.summary);
  _renderStack(parsed.stack);
  _renderStructure(parsed.structure);
  _renderSetup(parsed.setup);
  _renderContribute(parsed.contribute);

  document.getElementById('results').style.display = 'block';
}

/** @param {string} summary */
function _renderSummary(summary) {
  document.getElementById('content-summary').innerHTML = `<p>${summary ?? ''}</p>`;
}

/** @param {string[]} stack */
function _renderStack(stack = []) {
  const tags = stack.map((tech, i) => {
    const cls = ['accent', 'purple', 'amber'][i % 3];
    return `<span class="tag ${cls}">${tech}</span>`;
  }).join('');
  document.getElementById('content-stack').innerHTML = `<div class="tag-row">${tags}</div>`;
}

/** @param {Array<{path:string, description:string}>} structure */
function _renderStructure(structure = []) {
  const items = structure.map(s =>
    `<li><div><code>${s.path}</code>&nbsp; ${s.description}</div></li>`
  ).join('');
  document.getElementById('content-structure').innerHTML = `<ul>${items}</ul>`;
}

/** @param {string[]} setup */
function _renderSetup(setup = []) {
  const steps = setup.map((s, i) => `
    <div class="step">
      <div class="step-num">${String(i + 1).padStart(2, '0')}</div>
      <div class="step-text">${s}</div>
    </div>`).join('');
  document.getElementById('content-setup').innerHTML = `<div class="step-list">${steps}</div>`;
}

/** @param {string[]} contribute */
function _renderContribute(contribute = []) {
  const items = contribute.map(c => `<li>${c}</li>`).join('');
  document.getElementById('content-contribute').innerHTML = `<ul>${items}</ul>`;
}

/** @param {object} parsed  Full AI result object */
function _renderHeroCard(parsed) {
  const card = document.getElementById('heroCard');
  if (!card) return;

  const { complexity = {}, prerequisites = [], onboarding_time = '', gotchas = [], demo_url = null } = parsed;

  // Hide gracefully for old cached entries lacking the new fields
  if (!complexity.level && !prerequisites.length && !onboarding_time && !gotchas.length) {
    card.style.display = 'none';
    return;
  }

  const levelKey   = (complexity.level ?? '').toLowerCase();
  const levelEmoji = { beginner: '🟢', intermediate: '🟡', advanced: '🔴' }[levelKey] ?? '🟡';
  const levelClass = ['beginner', 'intermediate', 'advanced'].includes(levelKey) ? levelKey : 'intermediate';

  const demoHtml = (demo_url && /^https?:\/\/.+/.test(demo_url))
    ? `<a href="${demo_url}" class="hero-pill demo-pill" target="_blank" rel="noopener noreferrer">🌐 Live Demo ↗</a>`
    : '';

  const prereqTags = prerequisites.map(p => `<span class="prereq-tag">${p}</span>`).join('');
  const prereqHtml = prerequisites.length
    ? `<div class="prereq-row"><span class="prereq-label">Prereqs</span>${prereqTags}</div>`
    : '';

  const gotchasItems = gotchas.map(g => `<li>${g}</li>`).join('');
  const gotchasHtml = gotchas.length
    ? `<div class="gotchas-section"><span class="gotchas-label">⚠ Watch out</span><ul class="gotchas-list">${gotchasItems}</ul></div>`
    : '';

  card.innerHTML = `
    <div class="hero-top">
      <span class="complexity-badge ${levelClass}">${levelEmoji} ${complexity.level ?? 'Unknown'}</span>
      ${onboarding_time ? `<span class="hero-pill time-pill">⏱ ${onboarding_time}</span>` : ''}
      ${demoHtml}
    </div>
    ${complexity.reason ? `<p class="complexity-reason">${complexity.reason}</p>` : ''}
    ${prereqHtml}
    ${gotchasHtml}
  `;
  card.style.display = 'block';
}

/* ------------------------------------------------------------
   Per-section copy
   ------------------------------------------------------------ */

/**
 * Copy a single section's content as plain text to the clipboard.
 * @param {'summary'|'stack'|'structure'|'setup'|'contribute'} sectionId
 */
export function copySectionContent(sectionId) {
  if (!lastResult) return;
  const { parsed } = lastResult;

  let text = '';
  switch (sectionId) {
    case 'summary':
      text = parsed.summary ?? ''; break;
    case 'stack':
      text = (parsed.stack ?? []).join(', '); break;
    case 'structure':
      text = (parsed.structure ?? []).map(s => `${s.path} — ${s.description}`).join('\n'); break;
    case 'setup':
      text = (parsed.setup ?? []).map((s, i) => `${i + 1}. ${s}`).join('\n'); break;
    case 'contribute':
      text = (parsed.contribute ?? []).map(c => `• ${c}`).join('\n'); break;
  }

  const btnId = `btn-copy-${sectionId}`;
  navigator.clipboard.writeText(text).then(() => {
    _flashButton(btnId, '✓', 'success', 2000);
  }).catch(() => {
    _showToast('📋 Could not access clipboard — try selecting the text manually.', 3000);
  });
}

/* ------------------------------------------------------------
   Export as Markdown
   ------------------------------------------------------------ */

/** Trigger a Markdown file download of the current onboarding guide. */
export function exportMarkdown() {
  if (!lastResult) return;
  const { owner, repo, url, parsed } = lastResult;

  const date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const lines = [
    `# ${owner}/${repo} — Onboarding Guide`,
    `> Generated by [RepoReady](https://github.com/maneesh-kumar-thakur/repoready) · ${date}`,
    `> Source: ${url}`,
    '',
    '---',
    '',
    ...(parsed.complexity?.level ? [
      '## 📊 Quick Snapshot',
      '',
      `**Complexity:** ${parsed.complexity.level}${parsed.complexity.reason ? ' — ' + parsed.complexity.reason : ''}`,

      ...(parsed.onboarding_time ? [`**Onboarding time:** ${parsed.onboarding_time}`] : []),
      ...(parsed.prerequisites?.length ? [`**Prerequisites:** ${parsed.prerequisites.join(', ')}`] : []),
      ...(parsed.demo_url ? [`**Live demo:** ${parsed.demo_url}`] : []),
      ...((parsed.gotchas?.length) ? ['', '### ⚠ Gotchas', '', ...parsed.gotchas.map(g => `- ${g}`)] : []),
      '',
      '---',
      '',
    ] : []),
    '## 💡 What This Project Does',
    '',
    parsed.summary ?? '',
    '',
    '## 🧩 Tech Stack',
    '',
    ...(parsed.stack ?? []).map(t => `- \`${t}\``),
    '',
    '## 🗂️ Folder Structure',
    '',
    ...(parsed.structure ?? []).flatMap(s => [`**\`${s.path}\`**`, s.description, '']),
    '## 🚀 How To Get Started',
    '',
    ...(parsed.setup ?? []).map((s, i) => `${i + 1}. ${s}`),
    '',
    '## 🏁 Where To Start Contributing',
    '',
    ...(parsed.contribute ?? []).map(c => `- ${c}`),
    '',
    '---',
    '',
    '*Generated with [RepoReady](https://github.com/maneesh-kumar-thakur/repoready) — instant AI-powered onboarding guides for any repo.*',
  ];

  _downloadFile(
    lines.join('\n'),
    `${owner}-${repo}-onboarding.md`,
    'text/markdown'
  );

  _flashButton('btnExport', '<span>✓</span> Downloaded!', 'success', 2000);
}

/* ------------------------------------------------------------
   Shareable Links
   ------------------------------------------------------------ */

/** Copy a pre-filled shareable URL to the clipboard. */
export function copyShareLink() {
  if (!lastResult) return;

  const shareUrl = `${globalThis.location.origin}${globalThis.location.pathname}?repo=${encodeURIComponent(lastResult.url)}`;

  navigator.clipboard.writeText(shareUrl).then(() => {
    _showToast(shareUrl);
    _flashButton('btnShare', '<span>✓</span> Copied!', 'success', 3000);
  }).catch(() => {
    // Clipboard API unavailable — surface the URL for manual copy
    _showToast(`📋 Copy manually: ${shareUrl}`, 6000);
    _flashButton('btnShare', '<span>👆</span> See link below', 'success', 6000);
  });
}

/**
 * If the page was loaded with a ?repo= query param, pre-fill the input
 * and show a hint to the user.
 */
export function applySharedLinkIfPresent() {
  const params    = new URLSearchParams(globalThis.location.search);
  const repoParam = params.get('repo');
  if (!repoParam) return;

  document.getElementById('repoUrl').value = repoParam;
  // Auto-switch the git provider tab to match the shared URL
  autoSelectGitProvider(repoParam);

  const hint = document.createElement('p');
  hint.className     = 'hint';
  hint.style.marginTop = '8px';
  hint.style.color     = '#a78bfa';
  hint.textContent   = '🔗 Shared link loaded — add your API key and click Analyze →';
  document.querySelector('.repo-input-wrapper').appendChild(hint);
  setTimeout(() => hint.remove(), 6000);
}

/* ------------------------------------------------------------
   Private helpers
   ------------------------------------------------------------ */

/**
 * Trigger a file download in the browser.
 * @param {string} content
 * @param {string} filename
 * @param {string} mimeType
 */
function _downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const a    = document.createElement('a');
  a.href     = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

/**
 * Temporarily change a button's inner HTML and add a CSS class, then revert.
 * @param {string} id
 * @param {string} html
 * @param {string} cssClass
 * @param {number} duration  ms
 */
function _flashButton(id, html, cssClass, duration) {
  const btn      = document.getElementById(id);
  const original = btn.innerHTML;
  btn.innerHTML  = html;
  btn.classList.add(cssClass);
  setTimeout(() => {
    btn.innerHTML = original;
    btn.classList.remove(cssClass);
  }, duration);
}

/**
 * Show the share toast with a message, then hide after a delay.
 * @param {string} message
 * @param {number} [duration=3000]
 */
function _showToast(message, duration = 3000) {
  const toast         = document.getElementById('shareToast');
  toast.textContent   = message;
  toast.style.display = 'block';
  setTimeout(() => { toast.style.display = 'none'; }, duration);
}

/* ------------------------------------------------------------
   Recent Repos History (localStorage)
   ------------------------------------------------------------ */

const HISTORY_KEY = 'repoready_history';
const HISTORY_MAX = 20;

/**
 * Persist an analyzed repo to localStorage and refresh the recent chips.
 * @param {string} owner
 * @param {string} repo
 * @param {string} url
 */
export function saveToHistory(owner, repo, url, provider, model, parsed) {
  let history = _getHistory();
  // Remove existing entry for same URL (move-to-front)
  history = history.filter(h => h.url !== url);
  history.unshift({ owner, repo, url, ts: Date.now(), provider, model, parsed });
  history = history.slice(0, HISTORY_MAX);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch { /* storage unavailable or full */ }
  renderHistory(url);
}

/**
 * Read history entries from localStorage.
 * @returns {Array<{owner:string, repo:string, url:string, ts:number}>}
 */
function _getHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
  } catch {
    return [];
  }
}

/**
 * Render history entries as sidebar items.
 * Called on page load and after every analysis.
 * @param {string} [activeUrl]  URL of the currently displayed result.
 */
export function renderHistory(activeUrl = null) {
  const history   = _getHistory();
  const container = document.getElementById('sidebarHistory');
  if (!container) return;

  if (history.length === 0) {
    container.innerHTML = '<p class="sidebar-empty">Analyze a repo to see it here.</p>';
    return;
  }

  const items = history.map(h => {
    const isActive = h.url === (activeUrl ?? lastResult?.url);
    const time     = _relativeTime(h.ts);
    const provider = (h.provider ?? 'ai').toLowerCase();
    return `
      <div class="sidebar-item ${isActive ? 'active' : ''}"
           onclick="loadFromHistory('${encodeURIComponent(h.url)}')"
           title="${h.url}">
        <div class="sidebar-item-repo">${h.owner}/${h.repo}</div>
        <div class="sidebar-item-meta">
          <span class="sidebar-item-provider">${provider}</span>
          <span>${time}</span>
        </div>
      </div>`;
  }).join('');

  container.innerHTML = items +
    `<button class="sidebar-clear" onclick="clearHistory()">✕ Clear all</button>`;
}

/** Wipe history from localStorage and reset the sidebar panel. */
export function clearHistory() {
  try { localStorage.removeItem(HISTORY_KEY); } catch { /* */ }
  renderHistory();
}

/**
 * Return the cached history entry for a URL, or null if not found.
 * @param {string} url
 * @returns {{owner:string, repo:string, url:string, ts:number, provider:string, model:string, parsed:object}|null}
 */
export function getCachedResult(url) {
  return _getHistory().find(h => h.url === url && h.parsed) ?? null;
}

/**
 * Show the cache-hit notice bar with a Re-run button.
 * @param {{owner:string, repo:string, ts:number, provider:string}} entry
 */
export function showCacheNotice(entry) {
  const el = document.getElementById('cacheNotice');
  if (!el) return;
  const time     = _relativeTime(entry.ts);
  const provider = (entry.provider ?? 'AI').toLowerCase();
  const model    = entry.model ? `${entry.model}` : null;
  const metaPills = [
    `<span class="cache-meta-pill">${provider}</span>`,
    model ? `<span class="cache-meta-pill">${model}</span>` : '',
    `<span class="cache-meta-pill">${time}</span>`,
  ].join('');

  el.innerHTML = `
    <div class="cache-badge">
      <span class="cache-badge-dot"></span>
      Saved result loaded instantly
    </div>
    <div class="cache-body">
      <div class="cache-info">
        <div class="cache-repo">🗂️ ${entry.owner}/${entry.repo}</div>
        <div class="cache-meta">${metaPills}</div>
        <p class="cache-desc">
          This is the result from your last analysis.<br>
          It loaded instantly — no API call was made.
          Want fresh output? Click <strong>Re‑run ↻</strong> on the right.
        </p>
      </div>
      <div class="cache-actions">
        <button class="btn-use-cached" onclick="hideCacheNotice()">&#10003; Keep this result</button>
        <button class="btn-rerun"      onclick="rerunAnalysis()">&#8635; Re‑run with AI</button>
      </div>
    </div>`;
  el.style.display = 'flex';
  el.style.flexDirection = 'column';
}

/** Hide the cache-hit notice bar. */
export function hideCacheNotice() {
  const el = document.getElementById('cacheNotice');
  if (el) el.style.display = 'none';
}

/**
 * Load a past analysis from sidebar history without calling the AI API.
 * Falls back to pre-filling the URL input if the entry has no saved result.
 * @param {string} encodedUrl  URL-encoded repository URL.
 */
export function loadFromHistory(encodedUrl) {
  const url     = decodeURIComponent(encodedUrl);
  const history = _getHistory();
  const entry   = history.find(h => h.url === url);

  if (entry?.parsed) {
    renderResults(entry.owner, entry.repo, url, entry.parsed);
    renderHistory(url);
  }

  // Always sync the URL input and platform badge
  document.getElementById('repoUrl').value = url;
  autoSelectGitProvider(url);

  // Close mobile sidebar after selection
  const sidebar = document.getElementById('sidebar');
  if (sidebar?.classList.contains('open')) {
    const overlay = document.getElementById('sidebarOverlay');
    sidebar.classList.remove('open');
    if (overlay) overlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  document.querySelector('.main-area')?.scrollTo({ top: 0, behavior: 'smooth' });
}

/** Private: human-readable relative time label. */
function _relativeTime(ts) {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60_000);
  if (mins < 1)  return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)  return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}
