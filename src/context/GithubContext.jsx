// GithubContext.jsx — Central state for active GitHub user, repos, recent searches, and quota
/* oxlint-disable react/only-export-components */

import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  fetchGithubUserBundle,
  getStoredRateLimit,
  hasStoredToken,
  saveTokenAndCheckQuota,
  clearStoredToken,
} from '../services/githubApi';

const GithubContext = createContext();
const SEARCH_KEY = 'gitmetrics_recent';
const USERNAME_RE = /^[a-zA-Z0-9]([a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;

export function GithubProvider({ children }) {
  const [user, setUser] = useState(null);
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastSearchedUsername, setLastSearchedUsername] = useState('');
  const [selectedRepo, setSelectedRepo] = useState(null);

  const [dataSource, setDataSource] = useState('live'); // 'live' | 'cache' | 'backup' | 'offline'
  const [cacheTimestamp, setCacheTimestamp] = useState(null);
  const [rateLimit, setRateLimit] = useState(() => getStoredRateLimit());
  const [hasToken, setHasToken] = useState(() => hasStoredToken());
  const [resetCount, setResetCount] = useState(0);
  const isBusyRef = useRef(false);

  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(SEARCH_KEY)) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(SEARCH_KEY, JSON.stringify(recentSearches));
    } catch {
      // ignore
    }
  }, [recentSearches]);

  const searchUser = useCallback(async (rawUsername, { forceRefresh = false } = {}) => {
    const username = (rawUsername || '').trim();
    if (!username || !USERNAME_RE.test(username)) {
      setError(username ? 'invalid' : 'empty');
      setUser(null);
      setRepos([]);
      return;
    }
    if (isBusyRef.current) return;

    isBusyRef.current = true;
    setLastSearchedUsername(username);
    setLoading(true);
    setError(null);

    try {
      const result = await fetchGithubUserBundle(username, { forceRefresh });
      setUser(result.user);
      setRepos(result.repos || []);
      setDataSource(result.source);
      setCacheTimestamp(result.cachedAt || Date.now());
      setRateLimit(result.rateLimit || getStoredRateLimit());
      setHasToken(hasStoredToken());

      setRecentSearches((prev) => [username, ...prev.filter((u) => u.toLowerCase() !== username.toLowerCase())].slice(0, 5));
    } catch (err) {
      if (err.isRateLimit) setError('rate_limit');
      else if (err.status === 404) setError('not_found');
      else if (err.name === 'TypeError' || err.message === 'Failed to fetch') setError('network');
      else setError('default');
      setUser(null);
      setRepos([]);
    } finally {
      isBusyRef.current = false;
      setLoading(false);
    }
  }, []);

  const refreshCurrentUser = useCallback(() => {
    const target = user?.login || lastSearchedUsername;
    if (target) searchUser(target, { forceRefresh: true });
  }, [user, lastSearchedUsername, searchUser]);

  const retryLastSearch = useCallback(() => {
    if (lastSearchedUsername) searchUser(lastSearchedUsername);
  }, [lastSearchedUsername, searchUser]);

  const resetSearch = useCallback(() => {
    setUser(null);
    setRepos([]);
    setError(null);
    setSelectedRepo(null);
    setLastSearchedUsername('');
    setResetCount((c) => c + 1);
  }, []);

  function clearRecentSearches() {
    setRecentSearches([]);
    localStorage.removeItem(SEARCH_KEY);
  }

  async function saveGithubToken(token) {
    const info = await saveTokenAndCheckQuota(token);
    setHasToken(hasStoredToken());
    setRateLimit(info || getStoredRateLimit());
    return info;
  }

  function removeGithubToken() {
    clearStoredToken();
    setHasToken(false);
    setRateLimit(null);
  }

  return (
    <GithubContext.Provider
      value={{
        user,
        repos,
        loading,
        error,
        recentSearches,
        selectedRepo,
        setSelectedRepo,
        searchUser,
        refreshCurrentUser,
        retryLastSearch,
        resetSearch,
        resetCount,
        clearRecentSearches,
        rateLimit,
        dataSource,
        cacheTimestamp,
        hasToken,
        saveGithubToken,
        removeGithubToken,
      }}
    >
      {children}
    </GithubContext.Provider>
  );
}

export function useGithub() {
  const ctx = useContext(GithubContext);
  if (!ctx) throw new Error('useGithub must be used within a GithubProvider');
  return ctx;
}
