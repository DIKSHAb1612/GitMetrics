// Header.jsx — Sticky navigation bar with routing links and theme toggle

import { Link, NavLink } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useGithub } from '../context/GithubContext';
import './Header.css';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/repositories', label: 'Repositories' },
  { to: '/compare', label: 'Compare' },
  { to: '/register', label: 'Register' },
  { to: '/about', label: 'About' },
];

function Header() {
  const { isDark, toggleTheme } = useTheme();
  const { resetSearch } = useGithub();

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="header-brand" onClick={resetSearch} aria-label="GitMetrics Home">
          <span className="brand-icon">⚡</span>
          <span className="brand-name">GitMetrics</span>
        </Link>

        <nav className="header-nav" aria-label="Main Navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          className="theme-toggle"
          onClick={toggleTheme}
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label="Toggle theme"
        >
          <span className="theme-icon">{isDark ? '☀️' : '🌙'}</span>
          <span className="theme-label">{isDark ? 'Light Mode' : 'Dark Mode'}</span>
        </button>
      </div>
    </header>
  );
}

export default Header;
