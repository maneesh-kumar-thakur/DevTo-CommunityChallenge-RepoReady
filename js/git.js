/**
 * git.js
 * Handles URL parsing and data fetching for GitHub, GitLab, and Bitbucket.
 */

'use strict';

import { MANIFEST_FILES, README_MAX_CHARS, FILE_TREE_MAX, MANIFEST_MAX_CHARS } from './config.js';

/* ------------------------------------------------------------
   URL Parsing
   ------------------------------------------------------------ */

/**
 * @typedef {{ platform: 'github'|'gitlab'|'bitbucket', owner: string, repo: string }} ParsedRepo
 */

/**
 * Parse a GitHub, GitLab, or Bitbucket URL into its components.
 * @param {string} url
 * @returns {ParsedRepo|null}
 */
export function parseRepoUrl(url) {
  let match;

  // GitHub: github.com/owner/repo
  match = url.match(/github\.com\/([^/]+)\/([^/?\s#]+)/);
  if (match) {
    return { platform: 'github', owner: match[1], repo: match[2].replace(/\.git$/, '') };
  }

  // GitLab: gitlab.com/owner(/subgroup)/repo
  match = url.match(/gitlab\.com\/((?:[^/]+\/)+?)([^/?\s#]+)\/?$/);
  if (match) {
    return {
      platform: 'gitlab',
      owner: match[1].replace(/\/$/, ''),
      repo: match[2].replace(/\.git$/, ''),
    };
  }

  // Bitbucket: bitbucket.org/owner/repo
  match = url.match(/bitbucket\.org\/([^/]+)\/([^/?\s#]+)/);
  if (match) {
    return { platform: 'bitbucket', owner: match[1], repo: match[2].replace(/\.git$/, '') };
  }

  return null;
}

/* ------------------------------------------------------------
   Shared helpers
   ------------------------------------------------------------ */

/**
 * Find and fetch the first recognisable package manifest from the file tree.
 * @param {string[]} fileTree
 * @param {(path: string) => Promise<string>} rawFetcher  Returns raw text content.
 * @returns {Promise<{pkgFile: string, pkgJson: string}>}
 */
async function fetchManifest(fileTree, rawFetcher) {
  const pkgFile = fileTree.find(f => MANIFEST_FILES.includes(f));
  if (!pkgFile) return { pkgFile: '', pkgJson: '' };

  try {
    const text = await rawFetcher(pkgFile);
    return { pkgFile, pkgJson: text.substring(0, MANIFEST_MAX_CHARS) };
  } catch {
    return { pkgFile: '', pkgJson: '' };
  }
}

/* ------------------------------------------------------------
   GitHub
   ------------------------------------------------------------ */

/**
 * @param {string} owner
 * @param {string} repo
 * @param {string} [token]
 */
async function fetchFromGitHub(owner, repo, token = '') {
  const headers = { Accept: 'application/vnd.github.v3+json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const base = `https://api.github.com/repos/${owner}/${repo}`;

  const [repoRes, readmeRes, treeRes] = await Promise.all([
    fetch(base, { headers }),
    fetch(`${base}/readme`, { headers }),
    fetch(`${base}/git/trees/HEAD?recursive=1`, { headers }),
  ]);

  if (!repoRes.ok) {
    if (repoRes.status === 404) throw new Error('Repository not found. If private, add a GitHub token above.');
    if (repoRes.status === 403) throw new Error('GitHub rate limit hit. Add a GitHub token to get 5,000 req/hr.');
    throw new Error(`GitHub API error ${repoRes.status}`);
  }

  const repoData = await repoRes.json();

  let readmeText = '';
  if (readmeRes.ok) {
    const rd = await readmeRes.json();
    readmeText = atob(rd.content.replace(/\n/g, '')).substring(0, README_MAX_CHARS);
  }

  let fileTree = [];
  if (treeRes.ok) {
    const td = await treeRes.json();
    fileTree = (td.tree || [])
      .filter(f => f.type === 'blob')
      .map(f => f.path)
      .slice(0, FILE_TREE_MAX);
  }

  const rawHeaders = token ? { Authorization: `Bearer ${token}` } : {};
  const { pkgFile, pkgJson } = await fetchManifest(fileTree, async (path) => {
    const res = await fetch(`https://raw.githubusercontent.com/${owner}/${repo}/HEAD/${path}`, { headers: rawHeaders });
    if (!res.ok) throw new Error();
    return res.text();
  });

  return {
    repoData: {
      description: repoData.description,
      stargazers_count: repoData.stargazers_count,
      language: repoData.language,
    },
    readmeText,
    fileTree,
    pkgFile,
    pkgJson,
  };
}

/* ------------------------------------------------------------
   GitLab
   ------------------------------------------------------------ */

/**
 * @param {string} owner  May include subgroup paths, e.g. "group/subgroup"
 * @param {string} repo
 * @param {string} [token]
 */
async function fetchFromGitLab(owner, repo, token = '') {
  const encodedPath = encodeURIComponent(`${owner}/${repo}`);
  const headers = token ? { 'PRIVATE-TOKEN': token } : {};
  const base = `https://gitlab.com/api/v4/projects/${encodedPath}`;

  const [projRes, filesRes] = await Promise.all([
    fetch(base, { headers }),
    fetch(`${base}/repository/tree?recursive=true&per_page=100`, { headers }),
  ]);

  if (!projRes.ok) {
    if (projRes.status === 404) throw new Error('GitLab repo not found. If private, add a GitLab token above.');
    throw new Error(`GitLab API error ${projRes.status}`);
  }

  const proj = await projRes.json();

  // Fetch the dominant language from the dedicated languages endpoint
  let topLanguage = null;
  try {
    const langRes = await fetch(`${base}/languages`, { headers });
    if (langRes.ok) {
      const langs = await langRes.json(); // { "Ruby": 78.5, "JavaScript": 21.5 }
      topLanguage = Object.keys(langs)[0] ?? null;
    }
  } catch { /* best-effort */ }

  const repoData = {
    description: proj.description,
    stargazers_count: proj.star_count,
    language: topLanguage,
  };

  let fileTree = [];
  if (filesRes.ok) {
    const files = await filesRes.json();
    fileTree = files.filter(f => f.type === 'blob').map(f => f.path);
  }

  let readmeText = '';
  try {
    const rdRes = await fetch(
      `${base}/repository/files/README.md/raw?ref=HEAD`,
      { headers }
    );
    if (rdRes.ok) readmeText = (await rdRes.text()).substring(0, README_MAX_CHARS);
  } catch { /* README not found — continue */ }

  const { pkgFile, pkgJson } = await fetchManifest(fileTree, async (path) => {
    const res = await fetch(
      `${base}/repository/files/${encodeURIComponent(path)}/raw?ref=HEAD`,
      { headers }
    );
    if (!res.ok) throw new Error();
    return res.text();
  });

  return { repoData, readmeText, fileTree, pkgFile, pkgJson };
}

/* ------------------------------------------------------------
   Bitbucket
   ------------------------------------------------------------ */

/**
 * @param {string} owner
 * @param {string} repo
 * @param {string} [token]  Format: "username:app_password"
 */
async function fetchFromBitbucket(owner, repo, token = '') {
  const headers = {};
  if (token) headers['Authorization'] = `Basic ${btoa(token)}`;

  const base = `https://api.bitbucket.org/2.0/repositories/${owner}/${repo}`;

  const [repoRes, srcRes] = await Promise.all([
    fetch(base, { headers }),
    fetch(`${base}/src?pagelen=100`, { headers }),
  ]);

  if (!repoRes.ok) {
    if (repoRes.status === 404) throw new Error('Bitbucket repo not found. If private, add username:app_password above.');
    throw new Error(`Bitbucket API error ${repoRes.status}`);
  }

  const repoJson = await repoRes.json();
  const defaultBranch = repoJson.mainbranch?.name ?? 'HEAD';

  const repoData = {
    description: repoJson.description,
    stargazers_count: 0, // Bitbucket doesn't expose this publicly
    language: repoJson.language,
  };

  let fileTree = [];
  if (srcRes.ok) {
    const srcJson = await srcRes.json();
    const rootEntries = srcJson.values || [];

    // Collect root-level files
    const rootFiles = rootEntries
      .filter(f => f.type === 'commit_file')
      .map(f => f.path);

    // Collect root-level directories for one level of recursion
    const rootDirs = rootEntries
      .filter(f => f.type === 'commit_directory')
      .map(f => f.path)
      .slice(0, 20); // cap to avoid too many parallel requests

    fileTree.push(...rootFiles);

    // Fetch contents of each root directory in parallel
    const dirResults = await Promise.all(
      rootDirs.map(dir =>
        fetch(`${base}/src/${defaultBranch}/${dir}?pagelen=80`, { headers })
          .then(r => r.ok ? r.json() : { values: [] })
          .then(j => (j.values || []).filter(f => f.type === 'commit_file').map(f => f.path))
          .catch(() => [])
      )
    );
    dirResults.forEach(paths => fileTree.push(...paths));

    // Deduplicate and cap
    fileTree = [...new Set(fileTree)].slice(0, FILE_TREE_MAX);
  }

  let readmeText = '';
  try {
    const rdRes = await fetch(`${base}/src/${defaultBranch}/README.md`, { headers });
    if (rdRes.ok) readmeText = (await rdRes.text()).substring(0, README_MAX_CHARS);
  } catch { /* README not found — continue */ }

  const { pkgFile, pkgJson } = await fetchManifest(fileTree, async (path) => {
    const res = await fetch(`${base}/src/${defaultBranch}/${path}`, { headers });
    if (!res.ok) throw new Error();
    return res.text();
  });

  return { repoData, readmeText, fileTree, pkgFile, pkgJson };
}

/* ------------------------------------------------------------
   Public API
   ------------------------------------------------------------ */

/**
 * Fetch repo data from the detected platform.
 * @param {'github'|'gitlab'|'bitbucket'} platform
 * @param {string} owner
 * @param {string} repo
 * @returns {Promise<object>}
 */
export async function fetchRepoData(platform, owner, repo) {
  const token = document.getElementById('gitToken')?.value.trim() ?? '';

  switch (platform) {
    case 'github':    return fetchFromGitHub(owner, repo, token);
    case 'gitlab':    return fetchFromGitLab(owner, repo, token);
    case 'bitbucket': return fetchFromBitbucket(owner, repo, token);
    default: throw new Error(`Unknown platform: ${platform}`);
  }
}
