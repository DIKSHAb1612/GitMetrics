// DashboardPage.jsx — Main GitHub analytics dashboard home page

import { useState } from 'react';
import { useGithub } from '../context/GithubContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { exportElementToPdf } from '../utils/pdfGenerator';
import { copyTextToClipboard } from '../utils/profileAnalyzer';
import { SAMPLE_USERNAMES } from '../data/fallbackProfiles';

import SearchBar from '../components/SearchBar';
import ProfileCard from '../components/ProfileCard';
import StatsCards from '../components/StatsCards';
import LanguageChart from '../components/LanguageChart';
import StarsChart from '../components/StarsChart';
import Timeline from '../components/Timeline';
import LanguageSection from '../components/LanguageSection';
import CareerRecommendations from '../components/CareerRecommendations';
import RepositoryList from '../components/RepositoryList';
import RecentSearches from '../components/RecentSearches';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ErrorMessage from '../components/ErrorMessage';
import RepoModal from '../components/RepoModal';
import ResumeModal from '../components/ResumeModal';
import RateLimitBanner from '../components/RateLimitBanner';

function DashboardPage() {
  const { isDark } = useTheme();
  const { addToast } = useToast();
  const {
    user,
    repos,
    loading,
    error,
    recentSearches,
    searchUser,
    refreshCurrentUser,
    retryLastSearch,
    clearRecentSearches,
    selectedRepo,
    setSelectedRepo,
    rateLimit,
    dataSource,
    resetCount,
  } = useGithub();

  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [showResumeModal, setShowResumeModal] = useState(false);
  const [resumeRoleId, setResumeRoleId] = useState(null);

  function openResumeBuilder(roleId = null) {
    setResumeRoleId(roleId);
    setShowResumeModal(true);
  }

  async function handleShareProfile() {
    if (!user?.login) return;
    const githubUrl = user.html_url || `https://github.com/${encodeURIComponent(user.login)}`;
    try {
      await copyTextToClipboard(githubUrl);
      addToast(`GitHub profile link copied: ${githubUrl}`, 'success');
    } catch {
      addToast(`GitHub link: ${githubUrl}`, 'info');
    }
  }

  async function handleDownloadPdf() {
    if (!user) return;
    setIsExportingPdf(true);
    addToast(`Generating PDF analytics report for @${user.login}...`, 'info');
    try {
      await exportElementToPdf('#dashboard-report-container', `gitmetrics-${user.login}-analytics.pdf`, `GitMetrics Report: ${user.name || user.login}`);
      addToast('Dashboard report downloaded successfully as PDF!', 'success');
    } catch {
      addToast('Failed to generate PDF. Please try again.', 'error');
    } finally {
      setIsExportingPdf(false);
    }
  }

  const sourcePrefix = {
    offline: '📦 Offline Demo Snapshot for ',
    backup: '🔄 Backup Live Report for ',
    cache: '⚡ Cached Analytics Report for ',
    live: '⚡ Live Analytics Report for ',
  };
  const reportPrefix = sourcePrefix[dataSource] || sourcePrefix.live;

  return (
    <div className="dashboard-page fade-in">
      <RateLimitBanner />

      <SearchBar
        key={resetCount}
        onSearch={searchUser}
        recentSearches={recentSearches}
        onRecentClick={searchUser}
        loading={loading}
      />

      {loading && <LoadingSkeleton />}

      {!loading && error && (
        <ErrorMessage
          type={error}
          onRetry={retryLastSearch}
          onSelectSample={searchUser}
          rateLimit={rateLimit}
        />
      )}

      {!loading && !error && user && (
        <div id="dashboard-report-container" className="dashboard fade-in">
          <div className="dashboard-toolbar">
            <span className="dashboard-toolbar-tag">
              {reportPrefix}
              <strong>@{user.login}</strong>
            </span>
            <div className="dashboard-toolbar-actions">
              <button type="button" className="btn-secondary dashboard-action-btn" onClick={refreshCurrentUser} disabled={loading}>
                🔄 Refresh Data
              </button>
              <button type="button" className="btn-secondary dashboard-action-btn" onClick={handleShareProfile} title="Copy direct GitHub profile link">
                🔗 Share GitHub Link
              </button>
              <button type="button" className="btn-secondary dashboard-action-btn" onClick={() => openResumeBuilder(null)}>
                📄 ATS Resume
              </button>
              <button type="button" className="btn-primary dashboard-action-btn dashboard-pdf-btn" onClick={handleDownloadPdf} disabled={isExportingPdf}>
                {isExportingPdf ? '⏳ Generating PDF...' : '📥 Download PDF Report'}
              </button>
            </div>
          </div>

          <ProfileCard user={user} />
          <StatsCards user={user} repos={repos} />

          <div className="charts-grid">
            <LanguageChart repos={repos} isDark={isDark} />
            <StarsChart repos={repos} isDark={isDark} />
          </div>

          <Timeline repos={repos} isDark={isDark} />
          <LanguageSection repos={repos} />

          <CareerRecommendations
            user={user}
            repos={repos}
            onOpenResume={openResumeBuilder}
          />

          <RepositoryList repos={repos} onSelect={setSelectedRepo} />
          <RecentSearches searches={recentSearches} onSelect={searchUser} onClear={clearRecentSearches} />
        </div>
      )}

      {!loading && !error && !user && (
        <div className="hero-section">
          <span className="hero-icon">⚡</span>
          <h1 className="hero-title">GitHub Profile Analytics</h1>
          <p className="hero-subtitle">
            Enter any GitHub username to generate analytics charts, career recommendations, and an ATS-scored developer resume.
          </p>
          <div className="hero-features">
            <span className="hero-feature-badge">📊 Language Charts</span>
            <span className="hero-feature-badge">🧭 Career Insights</span>
            <span className="hero-feature-badge">📄 ATS Resume PDF</span>
            <span className="hero-feature-badge">🔗 GitHub Sharing</span>
            <span className="hero-feature-badge">🌙 Dark / Light Mode</span>
          </div>

          <div className="hero-quick-samples">
            <span className="hero-samples-label">Try an instant profile:</span>
            <div className="hero-samples-list">
              {SAMPLE_USERNAMES.map((name) => (
                <button key={name} type="button" className="btn-secondary hero-sample-btn" onClick={() => searchUser(name)}>
                  👤 {name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {selectedRepo && <RepoModal repo={selectedRepo} onClose={() => setSelectedRepo(null)} />}
      {showResumeModal && user && (
        <ResumeModal user={user} repos={repos} initialRoleId={resumeRoleId} onClose={() => setShowResumeModal(false)} />
      )}
    </div>
  );
}

export default DashboardPage;
