/**
 * tests/ai.test.js
 * Unit tests for parseAIResponse() and buildPrompt() in js/ai.js
 * Run: node --test tests/ai.test.js
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { parseAIResponse, buildPrompt } from '../js/ai.js';

/* ------------------------------------------------------------------ */
/*  parseAIResponse                                                      */
/* ------------------------------------------------------------------ */
describe('parseAIResponse', () => {

  it('parses a clean JSON string', () => {
    const input = JSON.stringify({ summary: 'Hello', stack: ['Node.js'] });
    const result = parseAIResponse(input);
    assert.equal(result.summary, 'Hello');
    assert.deepEqual(result.stack, ['Node.js']);
  });

  it('extracts JSON wrapped in markdown code fences (```json)', () => {
    const input = '```json\n{"summary":"wrapped","stack":[]}\n```';
    const result = parseAIResponse(input);
    assert.equal(result.summary, 'wrapped');
  });

  it('extracts JSON wrapped in plain code fences (```)', () => {
    const input = '```\n{"summary":"plain fence","stack":[]}\n```';
    const result = parseAIResponse(input);
    assert.equal(result.summary, 'plain fence');
  });

  it('handles leading/trailing whitespace around the JSON', () => {
    const input = '  \n  {"summary":"padded","stack":[]}  \n  ';
    const result = parseAIResponse(input);
    assert.equal(result.summary, 'padded');
  });

  it('handles a response with explanatory text before the JSON', () => {
    const input = 'Here is the analysis:\n{"summary":"after text","stack":["Python"]}';
    const result = parseAIResponse(input);
    assert.equal(result.summary, 'after text');
  });

  it('throws when the response contains no JSON object', () => {
    assert.throws(
      () => parseAIResponse('Sorry, I cannot help with that.'),
      /unexpected format/i,
    );
  });

  it('throws when the response is an empty string', () => {
    assert.throws(
      () => parseAIResponse(''),
      /unexpected format/i,
    );
  });

  it('preserves all fields from the full new schema', () => {
    const payload = {
      summary:        'A test project.',
      stack:          ['TypeScript', 'Node.js'],
      complexity:     { level: 'Intermediate', reason: 'Uses custom build pipeline' },
      prerequisites:  ['Node.js ≥18', 'TypeScript'],
      onboarding_time:'~2 hours',
      gotchas:        ['Run npm run build before serving'],
      demo_url:       'https://example.com/demo',
      structure:      [{ path: 'src/', description: 'Source files' }],
      setup:          ['Clone the repo', 'Run npm install'],
      contribute:     ['Start with good-first-issue label'],
    };
    const result = parseAIResponse(JSON.stringify(payload));
    assert.equal(result.complexity.level,  'Intermediate');
    assert.equal(result.onboarding_time,   '~2 hours');
    assert.equal(result.demo_url,          'https://example.com/demo');
    assert.equal(result.gotchas.length,    1);
    assert.equal(result.prerequisites[0], 'Node.js ≥18');
  });
});

/* ------------------------------------------------------------------ */
/*  buildPrompt                                                          */
/* ------------------------------------------------------------------ */
describe('buildPrompt', () => {

  const baseData = {
    repoData:   { description: 'A cool library', stargazers_count: 42, language: 'TypeScript' },
    readmeText: '# My Project\nThis is how it works.',
    fileTree:   ['src/', 'src/index.ts', 'tests/'],
    pkgFile:    null,
    pkgJson:    null,
  };

  it('includes the owner and repo name', () => {
    const prompt = buildPrompt('myorg', 'myrepo', baseData);
    assert.ok(prompt.includes('myorg/myrepo'));
  });

  it('includes the repository description', () => {
    const prompt = buildPrompt('a', 'b', baseData);
    assert.ok(prompt.includes('A cool library'));
  });

  it('includes the README text', () => {
    const prompt = buildPrompt('a', 'b', baseData);
    assert.ok(prompt.includes('This is how it works'));
  });

  it('includes the file tree entries', () => {
    const prompt = buildPrompt('a', 'b', baseData);
    assert.ok(prompt.includes('src/index.ts'));
  });

  it('includes all required JSON schema field names', () => {
    const prompt = buildPrompt('a', 'b', baseData);
    for (const field of ['summary', 'stack', 'complexity', 'prerequisites',
      'onboarding_time', 'gotchas', 'demo_url', 'structure', 'setup', 'contribute']) {
      assert.ok(prompt.includes(`"${field}"`), `Prompt missing field: ${field}`);
    }
  });

  it('omits the package file section when pkgFile is null', () => {
    const prompt = buildPrompt('a', 'b', baseData);
    // Should not have an empty package file block
    assert.ok(!prompt.includes('null:\n'));
  });

  it('includes the package file contents when provided', () => {
    const data = {
      ...baseData,
      pkgFile: 'package.json',
      pkgJson: '{"name":"myrepo","version":"1.0.0"}',
    };
    const prompt = buildPrompt('a', 'b', data);
    assert.ok(prompt.includes('package.json'));
    assert.ok(prompt.includes('"name":"myrepo"'));
  });

  it('handles a missing README gracefully (shows Not available)', () => {
    const data = { ...baseData, readmeText: '' };
    const prompt = buildPrompt('a', 'b', data);
    assert.ok(prompt.includes('Not available'));
  });

  it('handles a missing description gracefully (shows N/A)', () => {
    const data = {
      ...baseData,
      repoData: { description: null, stargazers_count: 0, language: null },
    };
    const prompt = buildPrompt('a', 'b', data);
    assert.ok(prompt.includes('N/A'));
  });
});
