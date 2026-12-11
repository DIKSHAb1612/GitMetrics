// AboutPage.jsx — Project overview, architecture, React Eval 2 syllabus mapping, and API security

import { Link } from 'react-router-dom';
import './AboutPage.css';

function AboutPage() {
  const topics = [
    {
      title: 'React Router & Navigation',
      icon: '🗺️',
      desc: 'Multi-page SPA architecture with declarative routes, NavLinks, active state indicators, Compare page, and 404 fallback routing.',
    },
    {
      title: 'Context API & State Management',
      icon: '🌐',
      desc: 'Centralized global state using ThemeContext, GithubContext, BookmarksContext, and ToastContext without complex external state libraries.',
    },
    {
      title: 'GitHub Profile Comparison',
      icon: '⚔️',
      desc: 'Side-by-side profile metrics comparison with independent fetch states, grouped Chart.js visualizations, and comparative analytics.',
    },
    {
      title: 'Downloadable PDF Reports',
      icon: '📥',
      desc: 'High-resolution PDF report generation for individual dashboards and profile comparisons using jsPDF and html2canvas.',
    },
    {
      title: 'Robust Rate-Limit & Backup API',
      icon: '🛡️',
      desc: 'Persistent localStorage caching (30m TTL), optional browser token (5,000/hr), automatic backup live API failover (/api/gh-public + ungh.cc), and offline snapshots.',
    },
    {
      title: 'Forms & Controlled Validation',
      icon: '📝',
      desc: 'Reusable controlled InputField component, real-time error handling, email/password regex validation, and keyboard submission.',
    },
    {
      title: 'Modals, Tabs & Dropdowns',
      icon: '🪟',
      desc: 'Accessible repository details modal with keyboard navigation (Esc), category tabs, sorting dropdowns, and toast notifications.',
    },
    {
      title: 'Search, Filter, Sort & Debounce',
      icon: '🔍',
      desc: 'Debounced search hook (useDebounce) reducing unnecessary calculations, language multi-filtering, and bidirectional sorting.',
    },
    {
      title: 'Pagination & Infinite Scroll',
      icon: '📄',
      desc: 'Dual-mode repository browsing: numbered page-by-page pagination or continuous infinite scrolling with load-more triggers.',
    },
    {
      title: 'Direct GitHub Profile Sharing',
      icon: '🔗',
      desc: 'One-click sharing that copies the user’s direct GitHub profile URL (https://github.com/...) cleanly to the clipboard.',
    },
    {
      title: 'ATS Resume Builder',
      icon: '📄',
      desc: 'Generates a customizable developer resume with live ATS compatibility scoring (0-100), missing keyword suggestions, template switch, Markdown copy, and PDF export.',
    },
    {
      title: 'Career Role Recommendations',
      icon: '🧭',
      desc: 'Analyzes primary languages, word-boundary repo domain signals, and experience level to suggest top developer roles with next skills to learn.',
    },
    {
      title: 'Local CRUD Workflow',
      icon: '💾',
      desc: 'Full Create, Read, Update, and Delete operations for study bookmarks and custom notes, persisted locally in Local Storage.',
    },
  ];

  const techStack = [
    { name: 'React 19', tag: 'UI Library' },
    { name: 'Vite', tag: 'Build Tool' },
    { name: 'React Router', tag: 'Routing' },
    { name: 'Chart.js & react-chartjs-2', tag: 'Data Visualizations' },
    { name: 'jsPDF & html2canvas', tag: 'PDF Generation' },
    { name: 'CSS Variables & Glassmorphism', tag: 'Styling' },
    { name: 'GitHub REST API', tag: 'Data Source' },
    { name: 'Browser Local Storage', tag: 'Persistence' },
  ];

  return (
    <div className="about-page-container fade-in">
      {/* Hero */}
      <div className="about-hero">
        <span className="about-hero-icon">⚡</span>
        <h1 className="about-title">About GitMetrics</h1>
        <p className="about-lead">
          GitMetrics is a GitHub Analytics Dashboard created to showcase core React architectural
          patterns, hooks, responsive design systems, and robust API handling.
        </p>
      </div>

      {/* Eval 2 Syllabus Coverage Grid */}
      <div className="syllabus-section">
        <h2 className="section-title">
          <span>📚</span> React Eval 2 Syllabus Implementation
        </h2>
        <div className="syllabus-grid">
          {topics.map((t) => (
            <div key={t.title} className="syllabus-card glass-card">
              <span className="syllabus-icon">{t.icon}</span>
              <h3 className="syllabus-card-title">{t.title}</h3>
              <p className="syllabus-card-desc">{t.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* API Security & Rate Limit Note */}
      <div className="security-section glass-card">
        <h2 className="section-title">
          <span>🔒</span> API Security & Production Best Practices
        </h2>
        <div className="security-content">
          <p>
            <strong>Public Client-Side Architecture:</strong> This application communicates directly
            with GitHub&apos;s unauthenticated REST API endpoint (limited to 60 requests/hour per IP).
          </p>
          <ul className="security-list">
            <li>
              <strong>No Hardcoded Tokens:</strong> GitHub Personal Access Tokens are never hardcoded
              into React components or checked into source control.
            </li>
            <li>
              <strong>Vite Environment Security:</strong> Environment variables with the <code>VITE_</code> prefix
              are bundled directly into client-side JavaScript and are visible in browser developer tools. They are never treated as secure secrets.
            </li>
            <li>
              <strong>Production Recommendation:</strong> If higher rate limits (5,000 req/hr) or authenticated access
              is required in production, requests must route through a backend API proxy (e.g. Node/Express, Next.js API Routes,
              or serverless functions) where the GitHub Token is securely stored in server-only environment variables.
            </li>
          </ul>
        </div>
      </div>

      {/* Tech Stack */}
      <div className="tech-section glass-card">
        <h2 className="section-title" style={{ marginBottom: '1rem' }}>
          <span>🛠️</span> Technologies & Libraries
        </h2>
        <div className="tech-badge-list">
          {techStack.map((tech) => (
            <div key={tech.name} className="tech-badge">
              <span className="tech-name">{tech.name}</span>
              <span className="tech-tag">{tech.tag}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Call to action */}
      <div className="about-cta glass-card">
        <h3>Ready to explore GitHub analytics?</h3>
        <p>Jump to the dashboard or explore repository metrics with live filters.</p>
        <div className="about-cta-buttons">
          <Link to="/" className="btn-primary">
            Go to Dashboard
          </Link>
          <Link to="/compare" className="btn-secondary">
            Compare Profiles
          </Link>
          <Link to="/repositories" className="btn-secondary">
            Explore Repositories
          </Link>
        </div>
      </div>
    </div>
  );
}

export default AboutPage;
