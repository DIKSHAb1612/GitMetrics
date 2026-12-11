// RepositoriesPage.jsx — Repository explorer with tabs, debounced search, filters, sorting, and pagination

import { useState, useMemo, useEffect } from 'react';
import { useGithub } from '../context/GithubContext';
import { useBookmarks } from '../context/BookmarksContext';
import { onAvatarError, SAMPLE_USERNAMES } from '../data/fallbackProfiles';
import useDebounce from '../hooks/useDebounce';
import RepositoryCard from '../components/RepositoryCard';
import RepoModal from '../components/RepoModal';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ErrorMessage from '../components/ErrorMessage';
import SearchBar from '../components/SearchBar';
import RateLimitBanner from '../components/RateLimitBanner';
import './RepositoriesPage.css';

const ITEMS_PER_PAGE = 6;
const TABS = [
  { id: 'all', label: '📂 All' },
  { id: 'starred', label: '⭐ Most Starred' },
  { id: 'updated', label: '🕒 Recently Updated' },
  { id: 'bookmarks', label: '🔖 Bookmarks' },
];
const SORT_OPTIONS = [
  { value: 'stars_desc', label: '⭐ Stars: High to Low' },
  { value: 'stars_asc', label: '⭐ Stars: Low to High' },
  { value: 'name_asc', label: '🔤 Name: A to Z' },
  { value: 'name_desc', label: '🔤 Name: Z to A' },
  { value: 'updated_desc', label: '🕒 Recently Updated' },
  { value: 'updated_asc', label: '🕒 Oldest Updated' },
];

function RepositoriesPage() {
  const { user, repos, loading, error, recentSearches, searchUser, retryLastSearch, selectedRepo, setSelectedRepo, rateLimit } = useGithub();
  const { bookmarks } = useBookmarks();

  const [activeTab, setActiveTab] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 300);
  const [selectedLanguage, setSelectedLanguage] = useState('all');
  const [sortBy, setSortBy] = useState('stars_desc');
  const [viewMode, setViewMode] = useState('pagination');
  const [currentPage, setCurrentPage] = useState(1);
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);

  useEffect(() => {
    setCurrentPage(1);
    setVisibleCount(ITEMS_PER_PAGE);
  }, [debouncedSearch, selectedLanguage, sortBy, activeTab]);

  const availableLanguages = useMemo(
    () => [...new Set(repos.map((r) => r.language).filter(Boolean))].sort(),
    [repos]
  );

  const processedRepos = useMemo(() => {
    let list = activeTab === 'bookmarks' ? [...bookmarks] : [...repos];
    if (activeTab === 'starred') list.sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0));
    if (activeTab === 'updated') list.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));

    if (debouncedSearch.trim()) {
      const q = debouncedSearch.toLowerCase().trim();
      list = list.filter((r) =>
        [r.name, r.description, r.note].some((field) => field?.toLowerCase().includes(q))
      );
    }

    if (selectedLanguage !== 'all') {
      list = list.filter((r) => r.language === selectedLanguage);
    }

    const sorters = {
      stars_desc: (a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0),
      stars_asc: (a, b) => (a.stargazers_count || 0) - (b.stargazers_count || 0),
      name_asc: (a, b) => (a.name || '').localeCompare(b.name || ''),
      name_desc: (a, b) => (b.name || '').localeCompare(a.name || ''),
      updated_desc: (a, b) => new Date(b.updated_at || 0) - new Date(a.updated_at || 0),
      updated_asc: (a, b) => new Date(a.updated_at || 0) - new Date(b.updated_at || 0),
    };
    return list.sort(sorters[sortBy] || sorters.stars_desc);
  }, [repos, bookmarks, activeTab, debouncedSearch, selectedLanguage, sortBy]);

  const totalPages = Math.ceil(processedRepos.length / ITEMS_PER_PAGE) || 1;
  const displayedRepos = viewMode === 'pagination'
    ? processedRepos.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)
    : processedRepos.slice(0, visibleCount);

  function resetFilters() {
    setSearchInput('');
    setSelectedLanguage('all');
    setSortBy('stars_desc');
  }

  return (
    <div className="repos-page-container fade-in">
      <RateLimitBanner />

      <div className="repos-page-header">
        <h1 className="repos-page-title"><span>📦</span> Repositories Explorer</h1>
        <p className="repos-page-subtitle">Search, filter, sort, paginate, and bookmark GitHub repositories.</p>
        <SearchBar onSearch={searchUser} recentSearches={recentSearches} onRecentClick={searchUser} loading={loading} />
      </div>

      {loading && <LoadingSkeleton />}
      {!loading && error && <ErrorMessage type={error} onRetry={retryLastSearch} onSelectSample={searchUser} rateLimit={rateLimit} />}

      {!loading && !error && !user && activeTab !== 'bookmarks' && (
        <div className="repos-empty-prompt glass-card">
          <span className="empty-prompt-icon">💡</span>
          <h3>No User Profile Selected</h3>
          <p>Enter a GitHub username above or pick a sample profile:</p>
          <div className="sample-profiles">
            {SAMPLE_USERNAMES.map((name) => (
              <button key={name} type="button" className="btn-secondary" onClick={() => searchUser(name)}>👤 {name}</button>
            ))}
          </div>
          {bookmarks.length > 0 && (
            <button type="button" className="btn-primary" style={{ marginTop: '1.25rem' }} onClick={() => setActiveTab('bookmarks')}>
              🔖 View Bookmarked Repositories ({bookmarks.length})
            </button>
          )}
        </div>
      )}

      {!loading && !error && (user || activeTab === 'bookmarks') && (
        <div className="explorer-wrapper">
          {user && activeTab !== 'bookmarks' && (
            <div className="explorer-user-strip glass-card">
              <img src={user.avatar_url} alt={user.login} className="user-strip-avatar" onError={(e) => onAvatarError(e, user.login)} />
              <div className="user-strip-info">
                <strong>{user.name || user.login}</strong>
                <span>@{user.login} • {repos.length} public repositories</span>
              </div>
            </div>
          )}

          <div className="repo-tabs-container">
            {TABS.map((tab) => {
              const count = tab.id === 'all' ? ` (${repos.length})` : tab.id === 'bookmarks' ? ` (${bookmarks.length})` : '';
              return (
                <button key={tab.id} type="button" className={`repo-tab-btn ${activeTab === tab.id ? 'active' : ''}`} onClick={() => setActiveTab(tab.id)}>
                  {tab.label}{count}
                </button>
              );
            })}
          </div>

          <div className="explorer-controls-bar glass-card">
            <div className="control-group search-filter-group">
              <label htmlFor="repo-filter-input" className="control-label">Filter:</label>
              <div className="filter-input-wrap">
                <span className="filter-icon">🔍</span>
                <input
                  id="repo-filter-input"
                  type="text"
                  className="filter-text-input"
                  placeholder="Filter by name or note..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                />
                {searchInput && <button type="button" className="filter-clear-btn" onClick={() => setSearchInput('')}>✕</button>}
              </div>
            </div>

            {activeTab !== 'bookmarks' && (
              <div className="control-group">
                <label htmlFor="repo-lang-select" className="control-label">Language:</label>
                <select id="repo-lang-select" className="control-select" value={selectedLanguage} onChange={(e) => setSelectedLanguage(e.target.value)}>
                  <option value="all">All Languages</option>
                  {availableLanguages.map((lang) => <option key={lang} value={lang}>{lang}</option>)}
                </select>
              </div>
            )}

            <div className="control-group">
              <label htmlFor="repo-sort-select" className="control-label">Sort By:</label>
              <select id="repo-sort-select" className="control-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                {SORT_OPTIONS.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
              </select>
            </div>

            <div className="control-group mode-toggle-group">
              <span className="control-label">View:</span>
              <div className="mode-pill-toggle">
                <button type="button" className={`mode-pill-btn ${viewMode === 'pagination' ? 'active' : ''}`} onClick={() => setViewMode('pagination')}>📄 Pages</button>
                <button type="button" className={`mode-pill-btn ${viewMode === 'infinite' ? 'active' : ''}`} onClick={() => setViewMode('infinite')}>♾️ Load More</button>
              </div>
            </div>
          </div>

          <div className="results-summary-row">
            <span className="results-count">Showing <strong>{displayedRepos.length}</strong> of <strong>{processedRepos.length}</strong> repositories</span>
            {(searchInput || selectedLanguage !== 'all') && (
              <button type="button" className="reset-filters-btn" onClick={resetFilters}>Reset Filters</button>
            )}
          </div>

          {displayedRepos.length > 0 ? (
            <div className="repos-grid">
              {displayedRepos.map((repo) => <RepositoryCard key={repo.id} repo={repo} onSelect={setSelectedRepo} />)}
            </div>
          ) : (
            <div className="no-repos-found glass-card">
              <span className="no-repos-icon">🔍</span>
              <h3>No Repositories Found</h3>
              <p>No repositories match your active search and filter criteria.</p>
              <button type="button" className="btn-primary" style={{ marginTop: '0.75rem' }} onClick={resetFilters}>Reset Filters</button>
            </div>
          )}

          {viewMode === 'pagination' && totalPages > 1 && (
            <div className="pagination-bar">
              <button type="button" className="btn-secondary pagination-btn" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1}>← Previous</button>
              <div className="pagination-numbers">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button key={page} type="button" className={`page-num-btn ${currentPage === page ? 'active' : ''}`} onClick={() => setCurrentPage(page)}>{page}</button>
                ))}
              </div>
              <button type="button" className="btn-secondary pagination-btn" onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>Next →</button>
            </div>
          )}

          {viewMode === 'infinite' && visibleCount < processedRepos.length && (
            <div className="infinite-load-more">
              <button type="button" className="btn-primary load-more-btn" onClick={() => setVisibleCount((p) => Math.min(p + ITEMS_PER_PAGE, processedRepos.length))}>
                ⬇️ Load More ({processedRepos.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </div>
      )}

      {selectedRepo && <RepoModal repo={selectedRepo} onClose={() => setSelectedRepo(null)} />}
    </div>
  );
}

export default RepositoriesPage;
