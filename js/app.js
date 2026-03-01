/**
 * app.js
 * Main entry point. Wires together git.js, ai.js, and ui.js.
 */

'use strict';

import { parseRepoUrl, fetchRepoData } from './git.js';
import { buildPrompt, callAI, parseAIResponse } from './ai.js';
import {
  selectAIProvider,
  selectGitProvider,
  showLoading,
  hideLoading,
  showError,
  hideError,
  renderResults,
  exportMarkdown,
  copyShareLink,
  applySharedLinkIfPresent,
  saveToHistory,
  renderHistory,
  clearHistory,
  autoSelectGitProvider,
  copySectionContent,
  loadFromHistory,
  getCachedResult,
  showCacheNotice,
  hideCacheNotice,
} from './ui.js';
import { AI_NO_KEY_PROVIDERS } from './config.js';

/* ------------------------------------------------------------
   State
   ------------------------------------------------------------ */

let currentAIProvider = 'claude';

/* ------------------------------------------------------------
   Provider selection (called from HTML onclick)
   ------------------------------------------------------------ */

globalThis.selectAIProvider = (provider, el) => {
  currentAIProvider = provider;
  selectAIProvider(provider, el);
};

globalThis.selectGitProvider = (provider, el) => {
  selectGitProvider(provider, el);
};

/* ------------------------------------------------------------
   Action handlers (called from HTML onclick)
   ------------------------------------------------------------ */

globalThis.analyzeRepo           = analyzeRepo;
globalThis.rerunAnalysis         = () => analyzeRepo(true);
globalThis.hideCacheNotice       = hideCacheNotice;
globalThis.exportMarkdown        = exportMarkdown;
globalThis.copyShareLink         = copyShareLink;
globalThis.clearHistory          = clearHistory;
globalThis.autoSelectGitProvider = autoSelectGitProvider;
globalThis.copySectionContent    = copySectionContent;
globalThis.loadFromHistory       = loadFromHistory;
globalThis.toggleTheme           = toggleTheme;
globalThis.toggleSidebar         = toggleSidebar;
globalThis.newAnalysis           = newAnalysis;

/* ------------------------------------------------------------
   Theme, Sidebar & Navigation helpers
   ------------------------------------------------------------ */

function toggleTheme() {
  const html = document.documentElement;
  const next = html.dataset.theme === 'light' ? 'dark' : 'light';
  html.dataset.theme = next;
  localStorage.setItem('rr_theme', next);
  const btn = document.getElementById('themeToggle');
  if (btn) btn.textContent = next === 'light' ? '☀️' : '🌙';
}

function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  const isOpen  = sidebar.classList.toggle('open');
  overlay.classList.toggle('open', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';
}

function newAnalysis() {
  document.getElementById('repoUrl').value                    = '';
  document.getElementById('results').style.display            = 'none';
  document.getElementById('detectedPlatform').style.display   = 'none';
  hideError();
  // Re-render sidebar to clear active state
  renderHistory();
  // Close mobile sidebar if open
  const sidebar = document.getElementById('sidebar');
  if (sidebar?.classList.contains('open')) toggleSidebar();
  globalThis.scrollTo({ top: 0, behavior: 'smooth' });
  document.querySelector('.main-area')?.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ------------------------------------------------------------
   Core: Analyze
   ------------------------------------------------------------ */

async function analyzeRepo(forceRefresh = false) {
  hideError();
  document.getElementById('results').style.display = 'none';

  const url    = document.getElementById('repoUrl').value.trim();
  const apiKey = document.getElementById('apiKey').value.trim();
  const model  = document.getElementById('modelSelect').value;

  if (!url) return showError('Please enter a repository URL.');
  if (!apiKey && !AI_NO_KEY_PROVIDERS.has(currentAIProvider))
    return showError('Please enter your AI API key.');

  const parsed = parseRepoUrl(url);
  if (!parsed) return showError('Invalid URL. Supported: github.com, gitlab.com, bitbucket.org');

  // — Cache check: show stored result instantly, let user opt to re-run —
  if (!forceRefresh) {
    const cached = getCachedResult(url);
    if (cached) {
      renderResults(cached.owner, cached.repo, url, cached.parsed);
      renderHistory(url);
      showCacheNotice(cached);
      return;
    }
  }
  hideCacheNotice();

  const btn = document.querySelector('.btn-analyze');
  btn.disabled = true;

  try {
    showLoading(`Fetching repository data from ${parsed.platform}`);

    const repoData = await fetchRepoData(parsed.platform, parsed.owner, parsed.repo);

    showLoading(`Sending to ${currentAIProvider} AI for analysis`);

    const prompt     = buildPrompt(parsed.owner, parsed.repo, repoData);
    const rawResponse = await callAI(currentAIProvider, prompt, apiKey, model);
    const result     = parseAIResponse(rawResponse);

    hideLoading();
    renderResults(parsed.owner, parsed.repo, url, result);
    saveToHistory(parsed.owner, parsed.repo, url, currentAIProvider, model, result);

  } catch (err) {
    hideLoading();
    showError(err.message || 'Something went wrong. Please try again.');
  } finally {
    btn.disabled = false;
  }
}

/* ------------------------------------------------------------
   Bootstrap
   ------------------------------------------------------------ */

document.addEventListener('DOMContentLoaded', () => {
  // Restore saved theme preference (prevent FOUC)
  const savedTheme = localStorage.getItem('rr_theme') || 'dark';
  document.documentElement.dataset.theme = savedTheme;
  const themeBtn = document.getElementById('themeToggle');
  if (themeBtn) themeBtn.textContent = savedTheme === 'light' ? '☀️' : '🌙';

  // Enter key triggers analysis
  document.getElementById('repoUrl').addEventListener('keydown', e => {
    if (e.key === 'Enter') analyzeRepo();
  });

  // Pre-fill from ?repo= query param if present
  applySharedLinkIfPresent();

  // Populate sidebar with persisted history
  renderHistory();
});
