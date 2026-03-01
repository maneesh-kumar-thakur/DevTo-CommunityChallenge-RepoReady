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
} from './ui.js';
import { AI_NO_KEY_PROVIDERS } from './config.js';

/* ------------------------------------------------------------
   State
   ------------------------------------------------------------ */

let currentAIProvider = 'claude';

/* ------------------------------------------------------------
   Provider selection (called from HTML onclick)
   ------------------------------------------------------------ */

window.selectAIProvider = (provider, el) => {
  currentAIProvider = provider;
  selectAIProvider(provider, el);
};

window.selectGitProvider = (provider, el) => {
  selectGitProvider(provider, el);
};

/* ------------------------------------------------------------
   Action handlers (called from HTML onclick)
   ------------------------------------------------------------ */

window.analyzeRepo           = analyzeRepo;
window.exportMarkdown        = exportMarkdown;
window.copyShareLink         = copyShareLink;
window.clearHistory          = clearHistory;
window.autoSelectGitProvider = autoSelectGitProvider;
window.copySectionContent    = copySectionContent;

/** Pre-fill the URL input from a history chip and scroll to the Analyze button. */
window.loadFromHistory = (encodedUrl) => {
  const url = decodeURIComponent(encodedUrl);
  document.getElementById('repoUrl').value = url;
  document.querySelector('.btn-analyze').scrollIntoView({ behavior: 'smooth', block: 'center' });
};

/* ------------------------------------------------------------
   Core: Analyze
   ------------------------------------------------------------ */

async function analyzeRepo() {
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
    saveToHistory(parsed.owner, parsed.repo, url);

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
  // Enter key triggers analysis
  document.getElementById('repoUrl').addEventListener('keydown', e => {
    if (e.key === 'Enter') analyzeRepo();
  });

  // Pre-fill from ?repo= query param if present
  applySharedLinkIfPresent();

  // Render any persisted recent repos
  renderHistory();
});
