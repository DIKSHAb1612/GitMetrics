// ErrorMessage.jsx — Displays error messages with icons, helpful recovery tips,
// offline sample profile fallback buttons for rate limits, and retry action.

import { SAMPLE_USERNAMES } from '../data/fallbackProfiles';
import './ErrorMessage.css';

// Map error types to icons and messages
const ERROR_CONFIGS = {
  not_found: {
    icon: '🔍',
    title: 'User Not Found',
    message: 'The requested GitHub username does not exist. Please check the spelling and try again.',
  },
  rate_limit: {
    icon: '⏳',
    title: 'GitHub Public IP Quota Reached',
    message: 'GitHub limits unauthenticated requests to 60/hr per IP (common on shared Wi-Fi). You can add a free token above for 5,000/hr, or load an offline demo profile below:',
  },
  network: {
    icon: '📡',
    title: 'Network Error',
    message: 'Unable to connect to GitHub. Please check your internet connection or try an offline demo profile below.',
  },
  empty: {
    icon: '✏️',
    title: 'Username Required',
    message: 'Please enter a GitHub username to search.',
  },
  invalid: {
    icon: '⚠️',
    title: 'Invalid Username Format',
    message: 'Usernames must only contain alphanumeric characters or hyphens (max 39 characters).',
  },
  default: {
    icon: '⚠️',
    title: 'Something Went Wrong',
    message: 'An unexpected error occurred while fetching GitHub data. Please try again.',
  },
};

function ErrorMessage({ type = 'default', customMessage = '', onRetry, onSelectSample, rateLimit }) {
  const config = ERROR_CONFIGS[type] || ERROR_CONFIGS.default;
  const showSampleRecovery = (type === 'rate_limit' || type === 'network') && typeof onSelectSample === 'function';

  return (
    <div className="error-container glass-card fade-in" role="alert">
      <div className="error-icon">{config.icon}</div>
      <h3 className="error-title">{config.title}</h3>
      <p className="error-message">{customMessage || config.message}</p>

      {type === 'rate_limit' && rateLimit?.resetDate && (
        <p className="error-reset-hint">
          ⏱️ Public IP quota resets at <strong>{rateLimit.resetDate}</strong>
        </p>
      )}

      {showSampleRecovery && (
        <div className="error-sample-recovery">
          <span className="error-sample-label">Instant Offline Demo Profiles:</span>
          <div className="error-sample-chips">
            {SAMPLE_USERNAMES.map((username) => (
              <button
                key={username}
                type="button"
                className="btn-secondary error-sample-btn"
                onClick={() => onSelectSample(username)}
              >
                👤 {username}
              </button>
            ))}
          </div>
        </div>
      )}

      {onRetry && (
        <button
          type="button"
          className="btn-primary error-retry-btn"
          onClick={onRetry}
        >
          🔄 Try Again
        </button>
      )}
    </div>
  );
}

export default ErrorMessage;
