/**
 * tests/git.test.js
 * Unit tests for parseRepoUrl() in js/git.js
 * Run: node --test tests/git.test.js
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { parseRepoUrl } from '../js/git.js';

/* ------------------------------------------------------------------ */
/*  GitHub                                                              */
/* ------------------------------------------------------------------ */
describe('parseRepoUrl — GitHub', () => {

  it('parses a standard https URL', () => {
    const result = parseRepoUrl('https://github.com/facebook/react');
    assert.deepEqual(result, { platform: 'github', owner: 'facebook', repo: 'react' });
  });

  it('strips a trailing .git suffix', () => {
    const result = parseRepoUrl('https://github.com/torvalds/linux.git');
    assert.deepEqual(result, { platform: 'github', owner: 'torvalds', repo: 'linux' });
  });

  it('ignores query params and hash fragments', () => {
    const result = parseRepoUrl('https://github.com/expressjs/express?tab=readme');
    assert.deepEqual(result, { platform: 'github', owner: 'expressjs', repo: 'express' });
  });

  it('handles URLs without the https:// scheme', () => {
    const result = parseRepoUrl('github.com/microsoft/vscode');
    assert.deepEqual(result, { platform: 'github', owner: 'microsoft', repo: 'vscode' });
  });

  it('handles a URL with a trailing slash after the repo name', () => {
    const result = parseRepoUrl('https://github.com/vuejs/vue/');
    assert.deepEqual(result, { platform: 'github', owner: 'vuejs', repo: 'vue' });
  });

  it('preserves the exact owner and repo casing', () => {
    const result = parseRepoUrl('https://github.com/ReactiveX/RxJS');
    assert.equal(result.owner, 'ReactiveX');
    assert.equal(result.repo,  'RxJS');
  });
});

/* ------------------------------------------------------------------ */
/*  GitLab                                                              */
/* ------------------------------------------------------------------ */
describe('parseRepoUrl — GitLab', () => {

  it('parses a simple owner/repo URL', () => {
    const result = parseRepoUrl('https://gitlab.com/gitlab-org/gitlab');
    assert.deepEqual(result, { platform: 'gitlab', owner: 'gitlab-org', repo: 'gitlab' });
  });

  it('handles a nested subgroup path', () => {
    const result = parseRepoUrl('https://gitlab.com/group/subgroup/my-repo');
    assert.equal(result.platform, 'gitlab');
    assert.equal(result.owner,    'group/subgroup');
    assert.equal(result.repo,     'my-repo');
  });

  it('strips a trailing .git suffix', () => {
    const result = parseRepoUrl('https://gitlab.com/user/project.git');
    assert.equal(result.repo, 'project');
  });
});

/* ------------------------------------------------------------------ */
/*  Bitbucket                                                           */
/* ------------------------------------------------------------------ */
describe('parseRepoUrl — Bitbucket', () => {

  it('parses a standard Bitbucket URL', () => {
    const result = parseRepoUrl('https://bitbucket.org/atlassian/python-bitbucket');
    assert.deepEqual(result, {
      platform: 'bitbucket',
      owner:    'atlassian',
      repo:     'python-bitbucket',
    });
  });

  it('strips a trailing .git suffix', () => {
    const result = parseRepoUrl('https://bitbucket.org/myteam/myrepo.git');
    assert.equal(result.repo, 'myrepo');
  });
});

/* ------------------------------------------------------------------ */
/*  Invalid / unsupported URLs                                          */
/* ------------------------------------------------------------------ */
describe('parseRepoUrl — invalid input', () => {

  it('returns null for an empty string', () => {
    assert.equal(parseRepoUrl(''), null);
  });

  it('returns null for a non-repo URL', () => {
    assert.equal(parseRepoUrl('https://google.com'), null);
  });

  it('returns null for a GitHub URL that is missing the repo segment', () => {
    assert.equal(parseRepoUrl('https://github.com/justanowner'), null);
  });

  it('returns null for a random string', () => {
    assert.equal(parseRepoUrl('not-a-url-at-all'), null);
  });
});
