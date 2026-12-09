// profileAnalyzer.js — Client-side Career Recommendations, Resume Builder,
// ATS Compatibility Scoring, and shared clipboard helper (0 extra API calls).

const ROLE_PROFILES = [
  {
    id: 'frontend',
    role: 'Frontend / UI Engineer',
    icon: '🎨',
    languages: ['JavaScript', 'TypeScript', 'HTML', 'CSS', 'Vue', 'Svelte'],
    keywords: ['react', 'nextjs', 'next.js', 'vue', 'ui', 'ux', 'css', 'frontend', 'tailwind', 'web', 'dom', 'design', 'component', 'redux', 'vite'],
    atsKeywords: ['React', 'JavaScript', 'TypeScript', 'HTML5', 'CSS3', 'Responsive Design', 'State Management', 'REST API', 'Accessibility'],
    recommendedNext: ['Testing (Jest / Vitest)', 'Web Accessibility (a11y)', 'Performance Optimization'],
    summaryHint: 'building responsive, accessible, component-driven web interfaces',
  },
  {
    id: 'fullstack',
    role: 'Full-Stack Web Developer',
    icon: '🚀',
    languages: ['JavaScript', 'TypeScript', 'Python', 'Go', 'PHP', 'Ruby', 'Java'],
    keywords: ['fullstack', 'full-stack', 'webapp', 'api', 'server', 'auth', 'cms', 'blog', 'ecommerce', 'dashboard', 'express', 'node', 'prisma', 'sql', 'mongodb', 'postgres', 'django', 'flask'],
    atsKeywords: ['JavaScript', 'TypeScript', 'Node.js', 'REST API', 'SQL', 'Authentication', 'Git', 'Cloud Deployment'],
    recommendedNext: ['System Design', 'CI/CD Pipelines', 'Database Indexing & Caching'],
    summaryHint: 'delivering end-to-end web applications across frontend UI, backend APIs, and databases',
  },
  {
    id: 'backend',
    role: 'Backend & API Engineer',
    icon: '⚙️',
    languages: ['Go', 'Java', 'Python', 'Rust', 'C#', 'Ruby', 'PHP', 'TypeScript', 'JavaScript'],
    keywords: ['api', 'backend', 'server', 'database', 'auth', 'gateway', 'microservice', 'rest', 'graphql', 'queue', 'cache', 'proto', 'grpc', 'express', 'spring', 'fastapi'],
    atsKeywords: ['REST API', 'Microservices', 'Database', 'Authentication', 'Caching', 'Scalability', 'Docker', 'Unit Testing'],
    recommendedNext: ['Redis / Message Queues', 'Docker & Containers', 'API Rate Limiting & Security'],
    summaryHint: 'architecting reliable backend services, APIs, and scalable data workflows',
  },
  {
    id: 'aiml',
    role: 'AI / ML & Data Developer',
    icon: '🤖',
    languages: ['Python', 'Jupyter Notebook', 'R', 'C++'],
    keywords: ['ai', 'ml', 'machine learning', 'deep learning', 'neural', 'model', 'llm', 'data', 'vision', 'nlp', 'jax', 'pytorch', 'tensorflow', 'pandas', 'numpy', 'scikit', 'dataset'],
    atsKeywords: ['Python', 'Machine Learning', 'Data Analysis', 'Model Training', 'Pandas', 'NumPy', 'Visualization', 'Evaluation Metrics'],
    recommendedNext: ['MLOps & Model Serving', 'Vector Databases / RAG', 'Experiment Tracking'],
    summaryHint: 'developing data pipelines, machine learning models, and intelligent automation',
  },
  {
    id: 'mobile',
    role: 'Mobile Application Developer',
    icon: '📱',
    languages: ['Kotlin', 'Swift', 'Dart', 'Java', 'TypeScript', 'JavaScript'],
    keywords: ['android', 'ios', 'flutter', 'react-native', 'react native', 'mobile', 'kotlin', 'swift', 'expo', 'apk'],
    atsKeywords: ['Android', 'iOS', 'Flutter', 'React Native', 'Mobile UI', 'REST API', 'Offline Storage', 'App Lifecycle'],
    recommendedNext: ['Native Device APIs', 'App Store / Play Store CI', 'Offline-First Sync'],
    summaryHint: 'building cross-platform and native mobile applications with smooth UX',
  },
  {
    id: 'systems',
    role: 'Systems & Low-Level Engineer',
    icon: '🧠',
    languages: ['C', 'C++', 'Rust', 'Assembly', 'Shell'],
    keywords: ['kernel', 'linux', 'os', 'compiler', 'memory', 'engine', 'firmware', 'embedded', 'driver', 'tlb', 'vm', 'native', 'posix'],
    atsKeywords: ['C', 'C++', 'Memory Management', 'Concurrency', 'Linux', 'Operating Systems', 'Performance Profiling', 'Git'],
    recommendedNext: ['Rust / Safe Concurrency', 'Kernel & Network Profiling', 'Static Analysis'],
    summaryHint: 'engineering high-performance systems software, tooling, and low-level architecture',
  },
  {
    id: 'devops',
    role: 'DevOps & Cloud Tooling Engineer',
    icon: '🛠️',
    languages: ['Shell', 'Go', 'Python', 'TypeScript', 'Rust', 'HCL'],
    keywords: ['cli', 'build', 'deploy', 'docker', 'kubernetes', 'terraform', 'ci', 'cd', 'turbo', 'edge', 'cloud', 'infra', 'automation', 'terminal', 'sdk', 'netlify', 'vercel'],
    atsKeywords: ['CI/CD', 'Docker', 'Automation', 'Cloud', 'CLI Tooling', 'Linux', 'Shell Scripting', 'Monitoring'],
    recommendedNext: ['Kubernetes Orchestration', 'Terraform (IaC)', 'Observability & Metrics'],
    summaryHint: 'building developer CLI tooling, automated pipelines, and cloud infrastructure',
  },
];

function hasWordMatch(corpus, keyword) {
  const escaped = keyword.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`\\b${escaped}\\b`, 'i').test(corpus);
}

function getLanguageCounts(repos = []) {
  const counts = {};
  repos.forEach((r) => {
    if (r.language) counts[r.language] = (counts[r.language] || 0) + 1;
  });
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([language, count]) => ({ language, count }));
}

export async function copyTextToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
}

export function getAvailableRoles() {
  return ROLE_PROFILES.map(({ id, role, icon }) => ({ id, role, icon }));
}

export function getDeveloperLevel(user, repos = []) {
  if (!user) return { label: 'Developer', detail: '' };
  const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
  const publicRepos = user.public_repos || repos.length || 0;
  const joinedYear = user.created_at ? new Date(user.created_at).getFullYear() : new Date().getFullYear();
  const years = Math.max(1, new Date().getFullYear() - joinedYear);

  if (totalStars >= 1000 || (user.followers || 0) >= 500) {
    return {
      label: 'High-Impact / Open Source Maintainer',
      detail: `${years}+ yrs on GitHub • ${totalStars.toLocaleString()} stars • ${(user.followers || 0).toLocaleString()} followers`,
    };
  }
  if (publicRepos >= 15 || totalStars >= 25 || years >= 3) {
    return {
      label: 'Active Builder / Intermediate Developer',
      detail: `${years}+ yrs on GitHub • ${publicRepos} public repos • ${totalStars.toLocaleString()} stars`,
    };
  }
  return {
    label: 'Emerging / Student Developer',
    detail: `${publicRepos} public repos • Active since ${joinedYear}`,
  };
}

export function getCareerRecommendations(user, repos = []) {
  if (!user) return [];

  const langs = getLanguageCounts(repos);
  const topLangs = langs.map((l) => l.language);
  const corpus = repos.map((r) => `${r.name || ''} ${r.description || ''} ${r.language || ''}`).join(' ');
  const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);

  const scored = ROLE_PROFILES.map((profile) => {
    let score = 32;
    let matchedRepoCount = 0;
    const matchedLangs = [];

    profile.languages.forEach((lang) => {
      const hit = langs.find((l) => l.language.toLowerCase() === lang.toLowerCase());
      if (hit) {
        matchedLangs.push(hit.language);
        matchedRepoCount += hit.count;
        score += Math.min(20, hit.count * 7);
      }
    });

    const matchedKeywords = profile.keywords.filter((kw) => hasWordMatch(corpus, kw));
    score += Math.min(26, matchedKeywords.length * 5);
    if (totalStars > 500 || (user.followers || 0) > 500) score += 5;
    else if ((user.public_repos || repos.length) >= 10) score += 3;

    const matchScore = Math.min(98, Math.max(42, score));
    const reasons = [];
    if (matchedLangs.length) reasons.push(`${matchedRepoCount} repo${matchedRepoCount > 1 ? 's' : ''} in ${matchedLangs.slice(0, 3).join(', ')}`);
    if (matchedKeywords.length) reasons.push(`domain signals: ${matchedKeywords.slice(0, 3).join(', ')}`);
    if (!reasons.length) {
      reasons.push(topLangs.length ? `Coding foundation in ${topLangs.slice(0, 2).join(' & ')}` : `${user.public_repos || 0} public repositories`);
    }

    return {
      id: profile.id,
      role: profile.role,
      icon: profile.icon,
      matchScore,
      fitLabel: matchScore >= 80 ? 'Strong Fit' : matchScore >= 62 ? 'Good Fit' : 'Emerging Fit',
      reason: `${reasons.join(' • ')}.`,
      skills: (matchedLangs.length ? matchedLangs : topLangs).slice(0, 4),
      growthSkills: profile.recommendedNext.filter((s) => !hasWordMatch(corpus, s.split(' ')[0])).slice(0, 2),
      summaryHint: profile.summaryHint,
    };
  });

  const topRoles = scored.sort((a, b) => b.matchScore - a.matchScore).slice(0, 3);
  if (totalStars >= 10000) {
    topRoles[2] = {
      id: 'opensource',
      role: 'Open Source Maintainer / Tech Lead',
      icon: '🌟',
      matchScore: Math.min(97, Math.max(84, topRoles[1].matchScore - 2)),
      fitLabel: 'Strong Fit',
      reason: `${totalStars.toLocaleString()} total stars and ${(user.followers || 0).toLocaleString()} followers across public projects.`,
      skills: topLangs.slice(0, 4),
      growthSkills: ['Release Governance', 'Community Mentorship'],
      summaryHint: 'leading widely-adopted open source software and engineering communities',
    };
  }
  return topRoles;
}

export function generateDeveloperResume(user, repos = [], targetRoleId = null) {
  if (!user) return null;

  const topLanguages = getLanguageCounts(repos).slice(0, 6).map((l) => l.language);
  const careerRoles = getCareerRecommendations(user, repos);
  const selected = targetRoleId ? ROLE_PROFILES.find((p) => p.id === targetRoleId) : null;
  const primaryRole = selected || careerRoles[0];

  const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
  const totalForks = repos.reduce((sum, r) => sum + (r.forks_count || 0), 0);
  const joinedYear = user.created_at ? new Date(user.created_at).getFullYear() : new Date().getFullYear();
  const activeYears = Math.max(1, new Date().getFullYear() - joinedYear);

  const projects = [...repos]
    .sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0))
    .slice(0, 4)
    .map((repo) => ({
      id: repo.id,
      name: repo.name,
      language: repo.language || 'Software',
      stars: repo.stargazers_count || 0,
      forks: repo.forks_count || 0,
      description: repo.description || `Public ${repo.language || 'software'} repository maintained by @${user.login}.`,
      url: repo.html_url,
    }));

  const summary =
    `${primaryRole ? primaryRole.role : 'Software Developer'} with ${activeYears}+ year${activeYears > 1 ? 's' : ''} on GitHub ` +
    `(${user.public_repos || repos.length} public repositories, ${totalStars.toLocaleString()} stars). ` +
    (topLanguages.length ? `Experienced in ${topLanguages.slice(0, 4).join(', ')}, ` : '') +
    `focused on ${primaryRole ? primaryRole.summaryHint : 'building reliable software projects'}.`;

  return {
    name: user.name || user.login,
    username: user.login,
    roleId: primaryRole?.id || 'fullstack',
    headline: primaryRole ? primaryRole.role : 'Software Developer',
    email: '',
    location: user.location || 'Remote / Global',
    company: user.company ? user.company.replace(/^@/, '') : null,
    profileUrl: user.html_url || `https://github.com/${user.login}`,
    joinedYear,
    summary,
    skills: topLanguages,
    impact: { publicRepos: user.public_repos || repos.length, totalStars, totalForks, followers: user.followers || 0 },
    projects,
    recommendedRoles: careerRoles.map((r) => r.role),
  };
}

export function evaluateAtsScore(resume, roleId = null) {
  if (!resume) return null;

  const target = ROLE_PROFILES.find((r) => r.id === (roleId || resume.roleId)) || ROLE_PROFILES[1];
  const fullText = [
    resume.name, resume.headline, resume.summary, resume.email, resume.location,
    ...(resume.skills || []),
    ...(resume.projects || []).map((p) => `${p.name} ${p.language} ${p.description}`),
  ].filter(Boolean).join(' ');

  const hasNameAndLink = Boolean(resume.name && resume.profileUrl);
  const hasEmail = Boolean(resume.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resume.email.trim()));
  const hasSummary = Boolean(resume.summary && resume.summary.trim().length >= 50);
  const hasMetrics = /\d+/.test(resume.summary || '') && resume.impact.publicRepos > 0;
  const skillCount = (resume.skills || []).length;
  const projectCount = (resume.projects || []).length;
  const documentedProjects = (resume.projects || []).filter((p) => p.description?.length > 15).length;

  const contactScore = (hasNameAndLink ? 10 : 0) + (hasEmail ? 10 : 0);
  const summaryScore = (hasSummary ? 10 : 0) + (hasMetrics ? 10 : 0);
  const skillsScore = skillCount >= 5 ? 20 : skillCount >= 3 ? 14 : skillCount >= 1 ? 8 : 0;
  const projectsScore = (projectCount >= 3 ? 10 : projectCount * 3) + (documentedProjects >= 3 ? 10 : documentedProjects * 3);

  const keywords = target.atsKeywords || [];
  const matchedKeywords = keywords.filter((kw) => hasWordMatch(fullText, kw));
  const missingKeywords = keywords.filter((kw) => !hasWordMatch(fullText, kw));
  const keywordScore = keywords.length ? Math.round((matchedKeywords.length / keywords.length) * 20) : 0;

  const score = Math.min(100, contactScore + summaryScore + skillsScore + projectsScore + keywordScore);
  return {
    score,
    grade: score >= 80 ? 'ATS Ready' : score >= 60 ? 'Good Draft' : 'Needs Optimization',
    targetRole: target.role,
    checks: [
      { label: 'Contact & GitHub Link', passed: hasNameAndLink && hasEmail, tip: hasEmail ? 'Name, email, and GitHub URL included' : 'Add contact email (+10 ATS pts)' },
      { label: 'Quantified Summary', passed: hasSummary && hasMetrics, tip: hasSummary && hasMetrics ? 'Includes role headline and metrics' : 'Include numeric project stats' },
      { label: 'Technical Skills (3+)', passed: skillCount >= 3, tip: `${skillCount} skills listed` },
      { label: 'Project Highlights (3+)', passed: projectCount >= 3 && documentedProjects >= 3, tip: `${documentedProjects} documented projects` },
    ],
    matchedKeywords,
    missingKeywords: missingKeywords.slice(0, 5),
  };
}

export function resumeToMarkdown(resume) {
  if (!resume) return '';
  const contact = [
    resume.email ? `Email: ${resume.email}` : null,
    `GitHub: ${resume.profileUrl}`,
    `Location: ${resume.location}`,
    resume.company ? `Organization: ${resume.company}` : null,
    `Active Since: ${resume.joinedYear}`,
  ].filter(Boolean).join(' | ');

  return [
    `# ${resume.name}`,
    `**${resume.headline}**`,
    contact,
    '',
    '## Professional Summary',
    resume.summary,
    '',
    '## Technical Skills',
    resume.skills.length ? resume.skills.join(' • ') : 'Open Source Development',
    '',
    '## GitHub Impact',
    `- **Public Repositories:** ${resume.impact.publicRepos.toLocaleString()}`,
    `- **Total Stars:** ${resume.impact.totalStars.toLocaleString()}`,
    `- **Total Forks:** ${resume.impact.totalForks.toLocaleString()}`,
    `- **Followers:** ${resume.impact.followers.toLocaleString()}`,
    '',
    '## Highlighted Projects',
    ...resume.projects.map((p) => `- **${p.name}** (${p.language} • ⭐ ${p.stars.toLocaleString()} • 🍴 ${p.forks.toLocaleString()}) — ${p.description} ([Repo](${p.url}))`),
    '',
    '## Target Roles',
    resume.recommendedRoles.join(' | '),
  ].join('\n');
}
