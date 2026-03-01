/**
 * tests/history.test.js
 * Unit tests for saveToHistory(), getCachedResult(), clearHistory() in js/ui.js
 *
 * Approach: mock browser globals (localStorage, document) on globalThis
 * BEFORE dynamically importing ui.js, so the module sees them when its
 * functions run.  No DOM library required.
 *
 * Run: node --test tests/history.test.js
 */

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

/* ------------------------------------------------------------------ */
/*  Browser globals mock                                                */
/* ------------------------------------------------------------------ */

// In-memory localStorage replacement
const _store = new Map();
globalThis.localStorage = {
  getItem:    key       => _store.get(key) ?? null,
  setItem:    (key, val) => _store.set(key, val),
  removeItem: key       => _store.delete(key),
  clear:      ()        => _store.clear(),
};

// document stub — renderHistory() returns early when container is null
globalThis.document = {
  getElementById:  () => null,
  querySelector:   () => null,
  createElement:   tag => ({ tagName: tag, className: '', style: {}, textContent: '', remove: () => {} }),
};

// navigator stub (used by copySectionContent, not under test here)
// Node 24 makes navigator a getter-only property on globalThis, so use defineProperty
Object.defineProperty(globalThis, 'navigator', {
  value: { clipboard: { writeText: async () => {} } },
  configurable: true,
  writable: true,
});

// dynamic import so mocks are set up before the module body evaluates
const { saveToHistory, getCachedResult, clearHistory } = await import('../js/ui.js');

const HISTORY_KEY = 'repoready_history';

/* ------------------------------------------------------------------ */
/*  Helpers                                                             */
/* ------------------------------------------------------------------ */
function readHistory() {
  return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
}

const PARSED_A = { summary: 'Repo A', stack: ['Node.js'] };
const PARSED_B = { summary: 'Repo B', stack: ['Python']  };

/* ------------------------------------------------------------------ */
/*  Tests                                                               */
/* ------------------------------------------------------------------ */
describe('saveToHistory', () => {

  beforeEach(() => { localStorage.clear(); });

  it('stores a new entry in localStorage', () => {
    saveToHistory('owner', 'repoA', 'https://github.com/owner/repoA', 'groq', 'llama3', PARSED_A);
    const history = readHistory();
    assert.equal(history.length, 1);
    assert.equal(history[0].owner, 'owner');
    assert.equal(history[0].repo,  'repoA');
    assert.equal(history[0].url,   'https://github.com/owner/repoA');
    assert.equal(history[0].provider, 'groq');
    assert.equal(history[0].model,    'llama3');
  });

  it('stores the full parsed result so it can be cached', () => {
    saveToHistory('owner', 'repoA', 'https://github.com/owner/repoA', 'groq', 'llama3', PARSED_A);
    const history = readHistory();
    assert.deepEqual(history[0].parsed, PARSED_A);
  });

  it('records a numeric timestamp', () => {
    const before = Date.now();
    saveToHistory('owner', 'repoA', 'https://github.com/owner/repoA', 'groq', 'llama3', PARSED_A);
    const after   = Date.now();
    const ts = readHistory()[0].ts;
    assert.ok(ts >= before && ts <= after, `Timestamp ${ts} not in range [${before}, ${after}]`);
  });

  it('moves an existing URL to the front (deduplication)', () => {
    saveToHistory('owner', 'repoA', 'https://github.com/owner/repoA', 'groq', 'llama3', PARSED_A);
    saveToHistory('owner', 'repoB', 'https://github.com/owner/repoB', 'groq', 'llama3', PARSED_B);
    // repoA was first, now re-add it — should move to position 0
    saveToHistory('owner', 'repoA', 'https://github.com/owner/repoA', 'claude', 'claude-3', PARSED_A);
    const history = readHistory();
    assert.equal(history.length,    2,      'Duplicate should not increase count');
    assert.equal(history[0].repo,   'repoA','Re-added repo should be at position 0');
    assert.equal(history[1].repo,   'repoB');
  });

  it('caps the history at 20 entries', () => {
    for (let i = 0; i < 25; i++) {
      saveToHistory('owner', `repo${i}`, `https://github.com/owner/repo${i}`, 'groq', 'llama3', PARSED_A);
    }
    const history = readHistory();
    assert.equal(history.length, 20);
  });

  it('most recently added entry is always at index 0', () => {
    saveToHistory('owner', 'repoA', 'https://github.com/owner/repoA', 'groq', 'llama3', PARSED_A);
    saveToHistory('owner', 'repoB', 'https://github.com/owner/repoB', 'groq', 'llama3', PARSED_B);
    assert.equal(readHistory()[0].repo, 'repoB');
  });
});

/* ------------------------------------------------------------------ */

describe('getCachedResult', () => {

  beforeEach(() => { localStorage.clear(); });

  it('returns the stored entry for a known URL', () => {
    saveToHistory('owner', 'repoA', 'https://github.com/owner/repoA', 'groq', 'llama3', PARSED_A);
    const result = getCachedResult('https://github.com/owner/repoA');
    assert.ok(result !== null);
    assert.deepEqual(result.parsed, PARSED_A);
  });

  it('returns null for an unknown URL', () => {
    const result = getCachedResult('https://github.com/nobody/nothing');
    assert.equal(result, null);
  });

  it('returns null when history is empty', () => {
    assert.equal(getCachedResult('https://github.com/owner/repoA'), null);
  });

  it('differentiates between two different URLs', () => {
    saveToHistory('owner', 'repoA', 'https://github.com/owner/repoA', 'groq', 'llama3', PARSED_A);
    saveToHistory('owner', 'repoB', 'https://github.com/owner/repoB', 'groq', 'llama3', PARSED_B);
    const a = getCachedResult('https://github.com/owner/repoA');
    const b = getCachedResult('https://github.com/owner/repoB');
    assert.equal(a.repo, 'repoA');
    assert.equal(b.repo, 'repoB');
  });
});

/* ------------------------------------------------------------------ */

describe('clearHistory', () => {

  beforeEach(() => { localStorage.clear(); });

  it('removes all history entries from localStorage', () => {
    saveToHistory('owner', 'repoA', 'https://github.com/owner/repoA', 'groq', 'llama3', PARSED_A);
    saveToHistory('owner', 'repoB', 'https://github.com/owner/repoB', 'groq', 'llama3', PARSED_B);
    clearHistory();
    assert.equal(readHistory().length, 0);
  });

  it('means getCachedResult returns null after clearing', () => {
    saveToHistory('owner', 'repoA', 'https://github.com/owner/repoA', 'groq', 'llama3', PARSED_A);
    clearHistory();
    assert.equal(getCachedResult('https://github.com/owner/repoA'), null);
  });

  it('is safe to call on an already-empty history', () => {
    assert.doesNotThrow(() => clearHistory());
  });
});
