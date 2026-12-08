// githubApi.js — Clean, simple GitHub data fetcher with:
// 1. 30-min localStorage cache
// 2. Primary api.github.com (with optional browser token for 5,000 req/hr)
// 3. Automatic live backup API (/api/gh-public -> ungh.cc) when 60/hr limit hits
// 4. Built-in offline snapshots if internet is unavailable

import { getFallbackBundle } from '../data/fallbackProfiles.js';

const CACHE_PREFIX = 'gitmetrics_bundle_';
const RATE_LIMIT_KEY = 'gitmetrics_rate_limit';
const TOKEN_KEY = 'gitmetrics_github_token';
const TTL_MS = 30 * 60 * 1000;

const pendingBundles = new Map();

// ---- Optional Browser-Local Token Helpers ----

export function hasStoredToken() {
  try {
    return Boolean((localStorage.getItem(TOKEN_KEY) || '').trim());
  } catch {
    return false;
  }
}

function getAuthHeaders(useToken = true) {
  const headers = { Accept: 'application/vnd.github+json' };
  const token = useToken ? (localStorage.getItem(TOKEN_KEY) || '').trim() : '';
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

export async function saveTokenAndCheckQuota(rawToken) {
  const token = (rawToken || '').trim();
  if (!token) {
    clearStoredToken();
    return null;
  }
  const res = await fetch('https://api.github.com/rate_limit', {
    headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}` },
  });
  if (res.status === 401) throw new Error('INVALID_TOKEN');

  localStorage.setItem(TOKEN_KEY, token);
  const core = res.ok ? (await res.json())?.resources?.core : null;
  return core ? saveRateLimit(core.limit, core.remaining, core.reset) : null;
}

export function clearStoredToken() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(RATE_LIMIT_KEY);
}

// ---- Rate Limit & Cache Helpers ----

function saveRateLimit(limit = 60, remaining = 60, resetEpoch) {
  const now = Math.floor(Date.now() / 1000);
  const reset = parseInt(resetEpoch, 10) || now + 3600;
  const info = {
    limit: parseInt(limit, 10) || 60,
    remaining: remaining !== null && remaining !== undefined ? parseInt(remaining, 10) : 60,
    reset,
    resetDate: new Date(reset * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
  try {
    localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify(info));
  } catch {
    // ignore
  }
  return info;
}

export function getStoredRateLimit() {
  try {
    const raw = localStorage.getItem(RATE_LIMIT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const now = Math.floor(Date.now() / 1000);
    const secondsLeft = Math.max(0, (parsed.reset || 0) - now);
    if (parsed.remaining === 0 && secondsLeft === 0) {
      return { ...parsed, remaining: parsed.limit || 60, isExhausted: false };
    }
    return { ...parsed, isExhausted: parsed.remaining === 0 && secondsLeft > 0 };
  } catch {
    return null;
  }
}

function getCachedBundle(cleanName) {
  try {
    const raw = localStorage.getItem(`${CACHE_PREFIX}${cleanName}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return { ...parsed, isExpired: Date.now() > (parsed.expiresAt || 0) };
  } catch {
    return null;
  }
}

function setCachedBundle(cleanName, user, repos) {
  const entry = JSON.stringify({ user, repos, cachedAt: Date.now(), expiresAt: Date.now() + TTL_MS });
  try {
    localStorage.setItem(`${CACHE_PREFIX}${cleanName}`, entry);
  } catch {
    Object.keys(localStorage).forEach((k) => {
      if (k.startsWith(CACHE_PREFIX)) localStorage.removeItem(k);
    });
    try {
      localStorage.setItem(`${CACHE_PREFIX}${cleanName}`, entry);
    } catch {
      // ignore
    }
  }
}

// ---- Backup Live API (/api/gh-public -> ungh.cc) ----

async function fetchFromBackup(cleanName) {
  try {
    const res = await fetch(`/api/gh-public?username=${encodeURIComponent(cleanName)}`);
    if (res.status === 404) {
      const err = new Error('USER_NOT_FOUND');
      err.status = 404;
      throw err;
    }
    if (res.ok && (res.headers?.get('content-type') || '').includes('application/json')) {
      const data = await res.json();
      if (data?.user) return { user: data.user, repos: data.repos || [] };
    }
  } catch (err) {
    if (err.status === 404) throw err;
  }

  // Static build fallback via ungh.cc
  try {
    const [uRes, rRes] = await Promise.all([
      fetch(`https://ungh.cc/users/${encodeURIComponent(cleanName)}`),
      fetch(`https://ungh.cc/users/${encodeURIComponent(cleanName)}/repos`),
    ]);
    if (uRes.status === 404) {
      const err = new Error('USER_NOT_FOUND');
      err.status = 404;
      throw err;
    }
    if (!uRes.ok) return null;
    const u = (await uRes.json())?.user;
    if (!u) return null;
    const reposRaw = rRes.ok ? (await rRes.json())?.repos || [] : [];
    const login = u.username || cleanName;
    const repos = reposRaw.map((r) => ({
      id: r.id || Math.floor(Math.random() * 1e9),
      name: r.name,
      full_name: r.repo || `${login}/${r.name}`,
      owner: { login },
      html_url: `https://github.com/${r.repo || `${login}/${r.name}`}`,
      description: r.description || null,
      language: r.language || null,
      stargazers_count: r.stars || 0,
      watchers_count: r.watchers || r.stars || 0,
      forks_count: r.forks || 0,
      open_issues_count: 0,
      default_branch: 'main',
      license: null,
      created_at: r.createdAt || new Date().toISOString(),
      updated_at: r.updatedAt || r.pushedAt || new Date().toISOString(),
    }));
    return {
      user: {
        login,
        name: u.name || login,
        avatar_url: `https://avatars.githubusercontent.com/${login}`,
        html_url: `https://github.com/${login}`,
        bio: null, location: null, company: null,
        public_repos: repos.length, followers: 0, following: 0,
        created_at: '2020-01-01T00:00:00Z',
      },
      repos,
    };
  } catch (err) {
    if (err.status === 404) throw err;
    return null;
  }
}

// ---- Main Public Entry Point ----

export async function fetchGithubUserBundle(username, { forceRefresh = false } = {}) {
  const cleanName = (username || '').trim().toLowerCase();
  if (!cleanName) throw new Error('EMPTY_USERNAME');

  const cached = getCachedBundle(cleanName);
  if (!forceRefresh && cached && !cached.isExpired) {
    return {
      user: cached.user,
      repos: cached.repos,
      source: 'cache',
      cachedAt: cached.cachedAt,
      rateLimit: getStoredRateLimit(),
    };
  }

  if (pendingBundles.has(cleanName)) return pendingBundles.get(cleanName);

  const task = (async () => {
    const rate = getStoredRateLimit();

    // If primary quota is already 0/60 without token, go directly to Backup API
    if (rate?.isExhausted && !hasStoredToken()) {
      const backup = await fetchFromBackup(cleanName);
      if (backup) {
        setCachedBundle(cleanName, backup.user, backup.repos);
        return { ...backup, source: 'backup', cachedAt: Date.now(), rateLimit: getStoredRateLimit() };
      }
      if (cached) return { user: cached.user, repos: cached.repos, source: 'cache', cachedAt: cached.cachedAt, rateLimit: rate };
      const offline = getFallbackBundle(cleanName);
      if (offline) return { ...offline, source: 'offline', cachedAt: Date.now(), rateLimit: rate };
      const err = new Error('RATE_LIMIT_EXCEEDED');
      err.isRateLimit = true;
      throw err;
    }

    try {
      let userRes = await fetch(`https://api.github.com/users/${encodeURIComponent(cleanName)}`, { headers: getAuthHeaders() });
      if (userRes.status === 401 && hasStoredToken()) {
        clearStoredToken();
        userRes = await fetch(`https://api.github.com/users/${encodeURIComponent(cleanName)}`, { headers: getAuthHeaders(false) });
      }

      const rateInfo = saveRateLimit(
        userRes.headers.get('x-ratelimit-limit'),
        userRes.headers.get('x-ratelimit-remaining'),
        userRes.headers.get('x-ratelimit-reset')
      );

      if (userRes.status === 404) {
        const err = new Error('USER_NOT_FOUND');
        err.status = 404;
        throw err;
      }

      if (userRes.status === 403 || userRes.status === 429) {
        const backup = await fetchFromBackup(cleanName);
        if (backup) {
          setCachedBundle(cleanName, backup.user, backup.repos);
          return { ...backup, source: 'backup', cachedAt: Date.now(), rateLimit: rateInfo };
        }
        if (cached) return { user: cached.user, repos: cached.repos, source: 'cache', cachedAt: cached.cachedAt, rateLimit: rateInfo };
        const offline = getFallbackBundle(cleanName);
        if (offline) return { ...offline, source: 'offline', cachedAt: Date.now(), rateLimit: rateInfo };
        const err = new Error('RATE_LIMIT_EXCEEDED');
        err.isRateLimit = true;
        throw err;
      }

      if (!userRes.ok) throw new Error(`HTTP_${userRes.status}`);

      const user = await userRes.json();
      let repos = [];
      if (user.public_repos > 0) {
        const reposRes = await fetch(
          `https://api.github.com/users/${encodeURIComponent(cleanName)}/repos?per_page=100&sort=updated`,
          { headers: getAuthHeaders() }
        );
        saveRateLimit(
          reposRes.headers.get('x-ratelimit-limit'),
          reposRes.headers.get('x-ratelimit-remaining'),
          reposRes.headers.get('x-ratelimit-reset')
        );
        if (reposRes.ok) repos = await reposRes.json();
      }

      setCachedBundle(cleanName, user, repos);
      return { user, repos, source: 'live', cachedAt: Date.now(), rateLimit: getStoredRateLimit() };
    } catch (err) {
      if (err.status === 404 || err.isRateLimit) throw err;
      const backup = await fetchFromBackup(cleanName).catch(() => null);
      if (backup) {
        setCachedBundle(cleanName, backup.user, backup.repos);
        return { ...backup, source: 'backup', cachedAt: Date.now(), rateLimit: getStoredRateLimit() };
      }
      if (cached) return { user: cached.user, repos: cached.repos, source: 'cache', cachedAt: cached.cachedAt, rateLimit: getStoredRateLimit() };
      const offline = getFallbackBundle(cleanName);
      if (offline) return { ...offline, source: 'offline', cachedAt: Date.now(), rateLimit: getStoredRateLimit() };
      throw err;
    } finally {
      pendingBundles.delete(cleanName);
    }
  })();

  pendingBundles.set(cleanName, task);
  return task;
}
