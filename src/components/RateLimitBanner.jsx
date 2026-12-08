// RateLimitBanner.jsx — Compact API quota bar, data source indicator, and optional token box

import { useState } from 'react';
import { useGithub } from '../context/GithubContext';
import { useToast } from '../context/ToastContext';
import './RateLimitBanner.css';

function RateLimitBanner() {
  const {
    rateLimit,
    dataSource,
    cacheTimestamp,
    hasToken,
    saveGithubToken,
    removeGithubToken,
    refreshCurrentUser,
    loading,
    user,
  } = useGithub();

  const { addToast } = useToast();
  const [showTokenBox, setShowTokenBox] = useState(false);
  const [tokenInput, setTokenInput] = useState('');
  const [saving, setSaving] = useState(false);

  const defaultLimit = hasToken ? 5000 : 60;
  const remaining = rateLimit?.remaining ?? defaultLimit;
  const limit = rateLimit?.limit || defaultLimit;
  const isExhausted = Boolean(rateLimit?.isExhausted);

  const sourceLabels = {
    cache: `⚡ Cached ${cacheTimestamp ? new Date(cacheTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}`,
    backup: '🔄 Live Backup API',
    offline: '📦 Offline Snapshot',
  };

  async function handleSaveToken(e) {
    e.preventDefault();
    if (!tokenInput.trim()) return addToast('Please paste a GitHub token.', 'warning');
    setSaving(true);
    try {
      const info = await saveGithubToken(tokenInput);
      setTokenInput('');
      setShowTokenBox(false);
      addToast(info?.limit ? `Token active (${info.remaining}/${info.limit} req/hr)` : 'Token saved!', 'success');
    } catch {
      addToast('Invalid or expired GitHub token.', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rate-limit-wrapper">
      <div className="quota-bar glass-card">
        <div className="quota-left">
          <div className="quota-indicator">
            <span className={`quota-dot ${isExhausted || remaining < 15 ? 'dot-warning' : 'dot-good'}`} />
            <span className="quota-label">{hasToken ? 'Auth Quota:' : 'API Quota:'}</span>
            <strong className="quota-numbers">{remaining.toLocaleString()}/{limit.toLocaleString()}</strong>
            {isExhausted && !hasToken && <span className="quota-reset">(Backup API Ready)</span>}
            {!isExhausted && rateLimit?.resetDate && <span className="quota-reset">(resets {rateLimit.resetDate})</span>}
          </div>

          {user && sourceLabels[dataSource] && (
            <div className="cached-badge">
              <span>{sourceLabels[dataSource]}</span>
              <button type="button" className="cache-refresh-btn" onClick={refreshCurrentUser} disabled={loading}>
                🔄 Refresh
              </button>
            </div>
          )}
        </div>

        <div className="quota-right">
          <button
            type="button"
            className={`sim-toggle-pill ${hasToken ? 'token-active' : ''}`}
            onClick={() => setShowTokenBox((p) => !p)}
          >
            {hasToken ? '🔑 Token Active (5,000/hr)' : '🔑 Add Token (5,000/hr)'}
          </button>
        </div>
      </div>

      {showTokenBox && (
        <div className="sim-modal-card glass-card fade-in">
          <div className="sim-modal-header">
            <h4>🔑 Optional GitHub Token (5,000 req/hr)</h4>
            <button type="button" className="sim-modal-close" onClick={() => setShowTokenBox(false)}>✕</button>
          </div>
          <p className="sim-modal-text">
            Saved only in your browser&apos;s <code>localStorage</code>. Optional — Backup API already works automatically at 0/60.
          </p>
          <form onSubmit={handleSaveToken} className="token-form-row">
            <input
              type="password"
              className="token-input"
              placeholder="Paste ghp_... or github_pat_..."
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              autoComplete="off"
            />
            <button type="submit" className="btn-primary sim-enable-btn" disabled={saving}>
              {saving ? 'Checking...' : 'Save & Verify'}
            </button>
            {hasToken && (
              <button
                type="button"
                className="btn-secondary sim-disable-btn"
                onClick={() => { removeGithubToken(); setShowTokenBox(false); addToast('Token removed.', 'info'); }}
              >
                Remove
              </button>
            )}
          </form>
        </div>
      )}
    </div>
  );
}

export default RateLimitBanner;
