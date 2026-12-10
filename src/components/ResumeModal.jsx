// ResumeModal.jsx — Customizable Developer Resume Builder & ATS Compatibility Checker

import { useState, useEffect, useMemo } from 'react';
import {
  generateDeveloperResume,
  evaluateAtsScore,
  getAvailableRoles,
  resumeToMarkdown,
  copyTextToClipboard,
} from '../utils/profileAnalyzer';
import { exportElementToPdf } from '../utils/pdfGenerator';
import { useToast } from '../context/ToastContext';
import './ResumeModal.css';

function ResumeModal({ user, repos, initialRoleId = null, onClose }) {
  const { addToast } = useToast();
  const availableRoles = useMemo(() => getAvailableRoles(), []);

  const [selectedRoleId, setSelectedRoleId] = useState(initialRoleId || '');
  const [templateStyle, setTemplateStyle] = useState('modern');
  const [customEmail, setCustomEmail] = useState('');
  const [extraSkillsText, setExtraSkillsText] = useState('');
  const [customSummary, setCustomSummary] = useState('');
  const [showEditor, setShowEditor] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  const baseResume = useMemo(
    () => generateDeveloperResume(user, repos, selectedRoleId || null),
    [user, repos, selectedRoleId]
  );

  const activeRoleId = selectedRoleId || baseResume?.roleId || 'fullstack';

  const finalResume = useMemo(() => {
    if (!baseResume) return null;
    const seen = new Set(baseResume.skills.map((s) => s.toLowerCase()));
    const mergedSkills = [...baseResume.skills];

    extraSkillsText.split(',').map((s) => s.trim()).filter(Boolean).forEach((skill) => {
      if (!seen.has(skill.toLowerCase())) {
        seen.add(skill.toLowerCase());
        mergedSkills.push(skill);
      }
    });

    return {
      ...baseResume,
      email: customEmail.trim(),
      summary: customSummary.trim() || baseResume.summary,
      skills: mergedSkills,
    };
  }, [baseResume, customEmail, customSummary, extraSkillsText]);

  const atsReport = useMemo(() => evaluateAtsScore(finalResume, activeRoleId), [finalResume, activeRoleId]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  if (!finalResume || !atsReport) return null;

  function handleAddKeyword(keyword) {
    const existing = extraSkillsText.split(',').map((s) => s.trim()).filter(Boolean);
    if (existing.some((s) => s.toLowerCase() === keyword.toLowerCase())) return;
    setExtraSkillsText(existing.length ? `${existing.join(', ')}, ${keyword}` : keyword);
    addToast(`Added "${keyword}" — ATS score updated!`, 'success');
  }

  async function handleCopyMarkdown() {
    try {
      await copyTextToClipboard(resumeToMarkdown(finalResume));
      addToast('Developer resume copied as Markdown!', 'success');
    } catch {
      addToast('Could not access clipboard. Try PDF export instead.', 'error');
    }
  }

  async function handleDownloadPdf() {
    setIsExporting(true);
    addToast(`Generating Resume PDF for @${finalResume.username}...`, 'info');
    try {
      await exportElementToPdf('#resume-pdf-container', `gitmetrics-${finalResume.username}-resume.pdf`, `${finalResume.name} — Developer Resume`);
      addToast('Resume PDF downloaded successfully!', 'success');
    } catch {
      addToast('Failed to export Resume PDF.', 'error');
    } finally {
      setIsExporting(false);
    }
  }

  const atsTier = atsReport.score >= 80 ? 'ats-high' : atsReport.score >= 60 ? 'ats-mid' : 'ats-low';

  return (
    <div className="modal-overlay fade-in" onClick={onClose} role="presentation">
      <div className="modal-container resume-modal-container glass-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="resume-modal-title">
        <div className="modal-header">
          <div className="modal-title-group">
            <span className="modal-badge">Resume Builder &amp; ATS Checker</span>
            <h2 id="resume-modal-title" className="modal-title">📄 Developer Resume — @{finalResume.username}</h2>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close resume modal">✕</button>
        </div>

        <div className="modal-body">
          {/* ATS Score Panel */}
          <div className="ats-panel glass-card">
            <div className="ats-panel-top">
              <div className="ats-score-summary">
                <span className={`ats-score-pill ${atsTier}`}>🎯 ATS Score: {atsReport.score}/100</span>
                <span className="ats-grade-label">{atsReport.grade}</span>
              </div>
              <button type="button" className="ats-toggle-editor-btn" onClick={() => setShowEditor((p) => !p)}>
                {showEditor ? 'Hide Customizer ▲' : 'Customize Resume ▼'}
              </button>
            </div>

            <div className="ats-progress-track">
              <div className={`ats-progress-fill ${atsTier}`} style={{ width: `${atsReport.score}%` }} />
            </div>

            <div className="ats-checks-grid">
              {atsReport.checks.map((chk) => (
                <div key={chk.label} className="ats-check-item">
                  <span>{chk.passed ? '✅' : '⚠️'}</span>
                  <div>
                    <strong>{chk.label}</strong>
                    <p>{chk.tip}</p>
                  </div>
                </div>
              ))}
            </div>

            {atsReport.missingKeywords.length > 0 && (
              <div className="ats-keywords-row">
                <span className="ats-kw-label">Click to add missing ATS keywords ({atsReport.targetRole}):</span>
                <div className="ats-kw-chips">
                  {atsReport.missingKeywords.map((kw) => (
                    <button key={kw} type="button" className="ats-add-kw-btn" onClick={() => handleAddKeyword(kw)}>+ {kw}</button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Resume Customizer */}
          {showEditor && (
            <div className="resume-builder-controls glass-card">
              <div className="builder-controls-grid">
                <div className="builder-field">
                  <label htmlFor="resume-role-select">Target Job Role:</label>
                  <select id="resume-role-select" className="builder-input" value={activeRoleId} onChange={(e) => setSelectedRoleId(e.target.value)}>
                    {availableRoles.map((r) => <option key={r.id} value={r.id}>{r.icon} {r.role}</option>)}
                  </select>
                </div>

                <div className="builder-field">
                  <label htmlFor="resume-template-select">Resume Template:</label>
                  <select id="resume-template-select" className="builder-input" value={templateStyle} onChange={(e) => setTemplateStyle(e.target.value)}>
                    <option value="modern">✨ Modern Accent</option>
                    <option value="ats_plain">📋 ATS Plain Classic</option>
                  </select>
                </div>

                <div className="builder-field">
                  <label htmlFor="resume-email-input">Contact Email (boosts ATS):</label>
                  <input id="resume-email-input" type="email" className="builder-input" placeholder="developer@example.com" value={customEmail} onChange={(e) => setCustomEmail(e.target.value)} />
                </div>

                <div className="builder-field">
                  <label htmlFor="resume-skills-input">Extra Skills (comma-separated):</label>
                  <input id="resume-skills-input" type="text" className="builder-input" placeholder="React, REST API, Docker, Git" value={extraSkillsText} onChange={(e) => setExtraSkillsText(e.target.value)} />
                </div>
              </div>

              <div className="builder-field" style={{ marginTop: '0.65rem' }}>
                <div className="builder-label-row">
                  <label htmlFor="resume-summary-input">Professional Summary (editable):</label>
                  {customSummary && (
                    <button type="button" className="builder-reset-link" onClick={() => setCustomSummary('')}>Reset</button>
                  )}
                </div>
                <textarea id="resume-summary-input" className="builder-input builder-textarea" rows={2} placeholder={baseResume.summary} value={customSummary} onChange={(e) => setCustomSummary(e.target.value)} />
              </div>
            </div>
          )}

          {/* Printable Resume Sheet */}
          <div id="resume-pdf-container" className={`resume-sheet ${templateStyle === 'ats_plain' ? 'resume-template-plain' : ''}`}>
            <div className="resume-doc-header">
              <div>
                <h3 className="resume-doc-name">{finalResume.name}</h3>
                <p className="resume-doc-headline">{finalResume.headline}</p>
              </div>
              <div className="resume-doc-meta">
                {finalResume.email && <span>✉️ {finalResume.email}</span>}
                <span>📍 {finalResume.location}</span>
                {finalResume.company && <span>🏢 {finalResume.company}</span>}
                <span>🗓️ GitHub since {finalResume.joinedYear}</span>
                <a href={finalResume.profileUrl} target="_blank" rel="noopener noreferrer">github.com/{finalResume.username} ↗</a>
              </div>
            </div>

            <div className="resume-section">
              <h4 className="resume-section-heading">Professional Summary</h4>
              <p className="resume-summary-text">{finalResume.summary}</p>
            </div>

            <div className="resume-section">
              <h4 className="resume-section-heading">Open Source Impact</h4>
              <div className="resume-impact-grid">
                {[
                  ['Repositories', finalResume.impact.publicRepos],
                  ['Total Stars', finalResume.impact.totalStars],
                  ['Total Forks', finalResume.impact.totalForks],
                  ['Followers', finalResume.impact.followers],
                ].map(([label, val]) => (
                  <div key={label} className="resume-impact-box">
                    <strong>{val.toLocaleString()}</strong>
                    <span>{label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="resume-section">
              <h4 className="resume-section-heading">Core Technical Skills</h4>
              <div className="resume-skills-list">
                {(finalResume.skills.length ? finalResume.skills : ['Software Engineering']).map((skill) => (
                  <span key={skill} className="resume-skill-tag">{skill}</span>
                ))}
              </div>
            </div>

            {finalResume.projects.length > 0 && (
              <div className="resume-section">
                <h4 className="resume-section-heading">Highlighted Projects</h4>
                <div className="resume-projects-list">
                  {finalResume.projects.map((proj) => (
                    <div key={proj.id} className="resume-project-item">
                      <div className="resume-project-top">
                        <strong>{proj.name}</strong>
                        <span className="resume-project-stats">{proj.language} • ⭐ {proj.stars.toLocaleString()} • 🍴 {proj.forks.toLocaleString()}</span>
                      </div>
                      <p className="resume-project-desc">{proj.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="resume-section">
              <h4 className="resume-section-heading">Recommended Target Roles</h4>
              <p className="resume-roles-line">{finalResume.recommendedRoles.join('  •  ')}</p>
            </div>
          </div>
        </div>

        <div className="modal-footer resume-modal-footer">
          <button type="button" className="btn-secondary" onClick={handleCopyMarkdown}>📋 Copy Markdown</button>
          <button type="button" className="btn-primary" onClick={handleDownloadPdf} disabled={isExporting}>
            {isExporting ? '⏳ Exporting PDF...' : '📥 Download Resume PDF'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ResumeModal;
