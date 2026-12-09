// CareerRecommendations.jsx — Suggests suitable developer roles, experience level,
// matched skills, and growth skills based on GitHub activity (0 extra API calls).

import { useMemo } from 'react';
import { getCareerRecommendations, getDeveloperLevel } from '../utils/profileAnalyzer';
import './CareerRecommendations.css';

function CareerRecommendations({ user, repos, onOpenResume }) {
  const recommendations = useMemo(
    () => getCareerRecommendations(user, repos),
    [user, repos]
  );

  const developerLevel = useMemo(
    () => getDeveloperLevel(user, repos),
    [user, repos]
  );

  if (!user || recommendations.length === 0) return null;

  return (
    <section className="career-section glass-card fade-in-up" aria-label="Career Recommendations">
      <div className="career-header">
        <div>
          <h3 className="section-title" style={{ marginBottom: '0.35rem' }}>
            <span>🧭</span> Career Role Recommendations
          </h3>
          <div className="career-level-strip">
            <span className="career-level-badge">🎯 {developerLevel.label}</span>
            <span className="career-level-detail">{developerLevel.detail}</span>
          </div>
        </div>

        {onOpenResume && (
          <button
            type="button"
            className="btn-secondary career-resume-btn"
            onClick={() => onOpenResume(recommendations[0]?.id)}
          >
            📄 Build ATS Resume
          </button>
        )}
      </div>

      <div className="career-grid">
        {recommendations.map((item, idx) => (
          <div key={item.id} className={`career-role-card ${idx === 0 ? 'career-top-match' : ''}`}>
            <div className="career-role-top">
              <span className="career-role-icon">{item.icon}</span>
              <div className="career-badges-group">
                <span className="career-fit-tag">{item.fitLabel}</span>
                <span className="career-match-badge">{item.matchScore}%</span>
              </div>
            </div>

            <h4 className="career-role-title">{item.role}</h4>
            <p className="career-role-reason">{item.reason}</p>

            {item.skills.length > 0 && (
              <div className="career-skills-block">
                <span className="career-block-label">Detected Skills:</span>
                <div className="career-skills-row">
                  {item.skills.map((skill) => (
                    <span key={skill} className="career-skill-pill">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {item.growthSkills && item.growthSkills.length > 0 && (
              <div className="career-growth-block">
                <span className="career-block-label">Next to Learn:</span>
                <div className="career-skills-row">
                  {item.growthSkills.map((skill) => (
                    <span key={skill} className="career-growth-pill">
                      + {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {onOpenResume && (
              <button
                type="button"
                className="career-card-cta"
                onClick={() => onOpenResume(item.id)}
              >
                Tailor Resume &amp; Check ATS →
              </button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

export default CareerRecommendations;
