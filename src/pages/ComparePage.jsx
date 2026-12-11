// ComparePage.jsx — Side-by-side GitHub Profile Comparison with grouped Chart.js and PDF export

import { useState } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { fetchGithubUserBundle } from '../services/githubApi';
import { onAvatarError } from '../data/fallbackProfiles';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';
import { exportElementToPdf } from '../utils/pdfGenerator';
import RateLimitBanner from '../components/RateLimitBanner';
import './ComparePage.css';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const USERNAME_RE = /^[a-zA-Z0-9]([a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;
const PRESETS = [
  ['facebook', 'google'],
  ['torvalds', 'gaearon'],
  ['vercel', 'netlify'],
];

const sumField = (repos, field) => repos.reduce((sum, r) => sum + (r[field] || 0), 0);

function getTopLanguages(repos) {
  const counts = {};
  repos.forEach((r) => {
    if (r.language) counts[r.language] = (counts[r.language] || 0) + 1;
  });
  return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 4);
}

function ComparePage() {
  const { isDark } = useTheme();
  const { addToast } = useToast();

  const [username1, setUsername1] = useState('');
  const [username2, setUsername2] = useState('');
  const [user1, setUser1] = useState(null);
  const [repos1, setRepos1] = useState([]);
  const [loading1, setLoading1] = useState(false);
  const [error1, setError1] = useState(null);

  const [user2, setUser2] = useState(null);
  const [repos2, setRepos2] = useState([]);
  const [loading2, setLoading2] = useState(false);
  const [error2, setError2] = useState(null);

  const [isExportingPdf, setIsExportingPdf] = useState(false);

  async function fetchProfile(username, setUser, setRepos, setLoading, setError) {
    const clean = (username || '').trim();
    if (!clean || !USERNAME_RE.test(clean)) {
      setError(clean ? 'Invalid username characters.' : 'Please enter a username.');
      setUser(null);
      setRepos([]);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const result = await fetchGithubUserBundle(clean);
      setUser(result.user);
      setRepos(result.repos || []);
      if (result.source === 'offline') {
        addToast(`Loaded offline demo snapshot for @${clean}.`, 'info');
      }
    } catch (err) {
      setUser(null);
      setRepos([]);
      if (err.status === 404) setError(`User "${clean}" not found.`);
      else if (err.isRateLimit || err.status === 403) setError('GitHub rate limit reached. Try presets below.');
      else setError('Failed to fetch user data. Check network.');
    } finally {
      setLoading(false);
    }
  }

  function runComparison(u1, u2) {
    fetchProfile(u1, setUser1, setRepos1, setLoading1, setError1);
    fetchProfile(u2, setUser2, setRepos2, setLoading2, setError2);
  }

  function handleCompare(e) {
    e.preventDefault();
    if (!username1.trim() || !username2.trim()) {
      addToast('Please enter both GitHub usernames to compare.', 'warning');
      return;
    }
    runComparison(username1, username2);
  }

  function handlePreset(u1, u2) {
    setUsername1(u1);
    setUsername2(u2);
    runComparison(u1, u2);
  }

  async function handleExportPdf() {
    if (!user1 || !user2) return;
    setIsExportingPdf(true);
    addToast('Generating comparison PDF report...', 'info');
    try {
      await exportElementToPdf(
        '#comparison-report-container',
        `gitmetrics-compare-${user1.login}-vs-${user2.login}.pdf`,
        `Comparison: ${user1.login} vs ${user2.login}`
      );
      addToast('Comparison PDF downloaded successfully!', 'success');
    } catch {
      addToast('Failed to generate PDF. Please try again.', 'error');
    } finally {
      setIsExportingPdf(false);
    }
  }

  const stars1 = sumField(repos1, 'stargazers_count');
  const stars2 = sumField(repos2, 'stargazers_count');
  const forks1 = sumField(repos1, 'forks_count');
  const forks2 = sumField(repos2, 'forks_count');
  const langs1 = getTopLanguages(repos1);
  const langs2 = getTopLanguages(repos2);

  const metricRows = user1 && user2 ? [
    { label: '👥 Followers', v1: user1.followers || 0, v2: user2.followers || 0, showHigher: true },
    { label: '📦 Public Repositories', v1: user1.public_repos || 0, v2: user2.public_repos || 0, showHigher: true },
    { label: '⭐ Total Stars (Top 100 Repos)', v1: stars1, v2: stars2, showHigher: true },
    { label: '🍴 Total Forks', v1: forks1, v2: forks2, showHigher: true },
    { label: '🔗 Following', v1: user1.following || 0, v2: user2.following || 0, showHigher: false },
  ] : [];

  const chartData = {
    labels: ['Followers', 'Public Repos', 'Total Stars (Fetched)', 'Total Forks'],
    datasets: [
      { label: user1?.login || 'Profile 1', data: [user1?.followers || 0, user1?.public_repos || 0, stars1, forks1], backgroundColor: '#58a6ff', borderRadius: 6 },
      { label: user2?.login || 'Profile 2', data: [user2?.followers || 0, user2?.public_repos || 0, stars2, forks2], backgroundColor: '#a371f7', borderRadius: 6 },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: isDark ? '#e6edf3' : '#1c2128', font: { family: 'Inter', size: 12, weight: '600' } } },
      tooltip: {
        backgroundColor: isDark ? 'rgba(22, 27, 34, 0.95)' : 'rgba(255, 255, 255, 0.95)',
        titleColor: isDark ? '#e6edf3' : '#1c2128',
        bodyColor: isDark ? '#8b949e' : '#57606a',
        borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
        borderWidth: 1,
      },
    },
    scales: {
      x: { ticks: { color: isDark ? '#8b949e' : '#57606a' }, grid: { color: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' } },
      y: { ticks: { color: isDark ? '#8b949e' : '#57606a' }, grid: { color: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' } },
    },
  };

  const bothLoaded = user1 && user2 && !loading1 && !loading2;

  return (
    <div className="compare-page-container fade-in">
      <RateLimitBanner />

      <div className="compare-header">
        <h1 className="compare-title"><span>⚔️</span> GitHub Profile Comparison</h1>
        <p className="compare-subtitle">Compare any two GitHub profiles side-by-side with metrics, languages, and charts.</p>

        <form onSubmit={handleCompare} className="compare-form glass-card">
          <div className="compare-inputs-grid">
            {[
              { id: 'user1-input', label: 'Profile A:', placeholder: 'e.g. torvalds', val: username1, setVal: setUsername1, err: error1 },
              { id: 'user2-input', label: 'Profile B:', placeholder: 'e.g. gaearon', val: username2, setVal: setUsername2, err: error2 },
            ].flatMap((inp, idx) => {
              const group = (
                <div key={inp.id} className="compare-input-group">
                  <label htmlFor={inp.id} className="compare-input-label">{inp.label}</label>
                  <div className="input-wrap">
                    <span className="input-prefix">👤</span>
                    <input
                      id={inp.id}
                      type="text"
                      placeholder={inp.placeholder}
                      value={inp.val}
                      onChange={(e) => inp.setVal(e.target.value)}
                      className="compare-text-input"
                    />
                  </div>
                  {inp.err && <span className="compare-field-error">⚠️ {inp.err}</span>}
                </div>
              );
              return idx === 0 ? [group, <div key="vs" className="compare-vs-badge">VS</div>] : [group];
            })}
          </div>

          <button type="submit" className="btn-primary compare-submit-btn" disabled={loading1 || loading2}>
            {loading1 || loading2 ? 'Comparing...' : 'Compare Profiles 🚀'}
          </button>
        </form>

        <div className="compare-presets">
          <span className="presets-label">Sample Comparisons:</span>
          {PRESETS.map(([u1, u2]) => (
            <button key={`${u1}-${u2}`} type="button" className="preset-chip" onClick={() => handlePreset(u1, u2)}>
              {u1} vs {u2}
            </button>
          ))}
        </div>
      </div>

      {(loading1 || loading2) && (
        <div className="compare-loading-card glass-card fade-in">
          <span className="loading-spinner" />
          <p>Fetching metrics for {loading1 ? username1 : ''} {loading1 && loading2 ? '& ' : ''}{loading2 ? username2 : ''}...</p>
        </div>
      )}

      {bothLoaded && (
        <div id="comparison-report-container" className="comparison-content-wrapper fade-in">
          <div className="compare-actions-bar">
            <span className="report-tag">📊 Comparison generated on {new Date().toLocaleDateString()}</span>
            <button type="button" className="btn-primary compare-pdf-btn" onClick={handleExportPdf} disabled={isExportingPdf}>
              {isExportingPdf ? '⏳ Generating PDF...' : '📥 Download Comparison PDF'}
            </button>
          </div>

          <div className="compare-profiles-row">
            {[
              { profile: user1, accent: 'profile-a-accent' },
              { profile: user2, accent: 'profile-b-accent' },
            ].map(({ profile, accent }) => (
              <div key={profile.login} className={`profile-compare-card glass-card ${accent}`}>
                <img
                  src={profile.avatar_url}
                  alt={profile.login}
                  className="compare-avatar"
                  onError={(e) => onAvatarError(e, profile.login)}
                />
                <div className="compare-profile-details">
                  <h3 className="compare-name">{profile.name || profile.login}</h3>
                  <span className="compare-handle">@{profile.login}</span>
                  <p className="compare-bio">{profile.bio || 'No public bio provided.'}</p>
                  <div className="compare-meta">
                    {profile.location && <span>📍 {profile.location}</span>}
                    <span>📅 Joined {new Date(profile.created_at).getFullYear()}</span>
                  </div>
                  <a href={profile.html_url} target="_blank" rel="noopener noreferrer" className="btn-secondary profile-link-btn">
                    GitHub Profile ↗
                  </a>
                </div>
              </div>
            ))}
          </div>

          <div className="metrics-compare-section glass-card">
            <h3 className="metrics-section-title"><span>📈</span> Key Metrics Comparison</h3>
            <div className="metrics-table">
              {metricRows.map(({ label, v1, v2, showHigher }) => (
                <div key={label} className="metric-row">
                  <div className={`metric-val ${v1 > v2 ? 'metric-higher' : ''}`}>
                    {v1.toLocaleString()}
                    {showHigher && v1 > v2 && <span className="higher-pill">Higher</span>}
                  </div>
                  <div className="metric-name">{label}</div>
                  <div className={`metric-val ${v2 > v1 ? 'metric-higher' : ''}`}>
                    {v2.toLocaleString()}
                    {showHigher && v2 > v1 && <span className="higher-pill">Higher</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="chart-card glass-card">
            <h3 className="metrics-section-title"><span>📊</span> Visual Metrics Breakdown</h3>
            <div className="compare-chart-wrapper">
              <Bar data={chartData} options={chartOptions} />
            </div>
          </div>

          <div className="languages-compare-grid">
            {[
              { login: user1.login, langs: langs1 },
              { login: user2.login, langs: langs2 },
            ].map(({ login, langs }) => (
              <div key={login} className="lang-col glass-card">
                <h4 className="lang-col-title">💻 {login}&apos;s Top Languages</h4>
                {langs.length > 0 ? (
                  <div className="lang-tags">
                    {langs.map(([lang, count]) => (
                      <div key={lang} className="lang-tag-item">
                        <span className="lang-name">{lang}</span>
                        <span className="lang-count">{count} repos</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="no-lang">No language data detected.</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default ComparePage;
