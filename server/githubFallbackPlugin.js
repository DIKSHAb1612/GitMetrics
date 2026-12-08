// githubFallbackPlugin.js — Simple Vite server middleware (/api/gh-public)
// Merges public github.com HTML and ungh.cc JSON when primary 60/hr IP quota is exhausted.

const USERNAME_RE = /^[a-zA-Z0-9]([a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;

function decodeHtml(str = '') {
  return String(str)
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&nbsp;/g, ' ')
    .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export function parseCompactCount(raw = '') {
  const clean = String(raw).trim().toLowerCase().replace(/,/g, '');
  const m = clean.match(/^(\d+(?:\.\d+)?)\s*([km])?$/);
  if (!m) return parseInt(clean.replace(/\D/g, ''), 10) || 0;
  const val = parseFloat(m[1]);
  return Math.round(val * (m[2] === 'k' ? 1000 : m[2] === 'm' ? 1000000 : 1));
}

export function parseGithubProfileHtml(html, username) {
  const pick = (re) => {
    const m = html.match(re);
    return m ? decodeHtml(m[1]) : '';
  };
  const years = [...html.matchAll(/id="year-link-(\d{4})"/g)].map((m) => parseInt(m[1], 10));
  const avatarMatch = html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/i);

  return {
    isOrg: /schema\.org\/Organization/i.test(html) || new RegExp(`href="/orgs/${username}/repositories"`, 'i').test(html),
    user: {
      login: username,
      name: pick(/class="[^"]*\bp-name\b[^"]*"[^>]*>([\s\S]*?)<\/span>/i) || pick(/<h1[^>]*class="[^"]*h2[^"]*"[^>]*>([\s\S]*?)<\/h1>/i) || username,
      avatar_url: avatarMatch ? avatarMatch[1] : `https://avatars.githubusercontent.com/${username}`,
      html_url: `https://github.com/${username}`,
      bio: pick(/class="[^"]*\buser-profile-bio\b[^"]*"[^>]*>[\s\S]*?<div[^>]*>([\s\S]*?)<\/div>/i) || null,
      location: pick(/itemprop="homeLocation"[\s\S]*?<span[^>]*class="[^"]*p-label[^"]*"[^>]*>([\s\S]*?)<\/span>/i) || null,
      company: pick(/itemprop="worksFor"[\s\S]*?<span[^>]*class="[^"]*p-org[^"]*"[^>]*>([\s\S]*?)<\/span>/i) || null,
      public_repos: parseCompactCount(pick(/data-tab-item="repositories"[\s\S]*?<span[^>]*class="[^"]*Counter[^"]*"[^>]*>([\d.,kKmM]+)<\/span>/i)),
      followers: parseCompactCount(pick(/href="[^"]*\?tab=followers"[^>]*>[\s\S]*?<span[^>]*class="[^"]*text-bold[^"]*"[^>]*>([\d.,kKmM]+)<\/span>/i) || pick(/<span[^>]*class="[^"]*text-bold[^"]*"[^>]*>([\d.,kKmM]+)<\/span>\s*followers/i)),
      following: parseCompactCount(pick(/href="[^"]*\?tab=following"[^>]*>[\s\S]*?<span[^>]*class="[^"]*text-bold[^"]*"[^>]*>([\d.,kKmM]+)<\/span>/i)),
      created_at: `${years.length ? Math.min(...years) : new Date().getFullYear()}-01-01T00:00:00Z`,
    },
  };
}

export function parseGithubReposHtml(html, username) {
  return html
    .split(/<li[^>]*itemprop="owns"|<div[^>]*data-testid="list-view-item"/i)
    .slice(1)
    .map((raw) => {
      const block = raw.slice(0, 5000);
      const link = block.match(/href="\/([^/"]+)\/([^"?#/"\s]+)"[^>]*itemprop="name codeRepository"/i) ||
        block.match(/itemprop="name codeRepository"[^>]*href="\/([^/"]+)\/([^"?#/"\s]+)"/i);
      if (!link) return null;

      const [, owner, name] = link;
      const pick = (re) => {
        const m = block.match(re);
        return m ? decodeHtml(m[1]) : '';
      };
      const updated = block.match(/<relative-time[^>]*datetime="([^"]+)"/i)?.[1] || new Date().toISOString();
      const stars = parseCompactCount(pick(/href="\/[^"]+\/stargazers"[^>]*>([\s\S]*?)<\/a>/i));

      return {
        id: Math.abs([...`${owner}/${name}`].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7)),
        name,
        full_name: `${owner}/${name}`,
        owner: { login: owner || username },
        html_url: `https://github.com/${owner}/${name}`,
        description: pick(/itemprop="description"[^>]*>([\s\S]*?)<\/p>/i) || null,
        language: pick(/itemprop="programmingLanguage"[^>]*>([\s\S]*?)<\/span>/i) || null,
        stargazers_count: stars,
        watchers_count: stars,
        forks_count: parseCompactCount(pick(/href="\/[^"]+\/forks"[^>]*>([\s\S]*?)<\/a>/i)),
        open_issues_count: 0,
        default_branch: 'main',
        license: null,
        created_at: updated,
        updated_at: updated,
      };
    })
    .filter(Boolean);
}

export function mergeUnghAndHtmlRepos(unghRepos = [], htmlRepos = [], username) {
  const htmlMap = new Map(htmlRepos.map((r) => [r.name.toLowerCase(), r]));
  const seen = new Set();

  const merged = unghRepos
    .filter((u) => u?.name)
    .map((u) => {
      seen.add(u.name.toLowerCase());
      const html = htmlMap.get(u.name.toLowerCase());
      return {
        id: u.id || html?.id || Math.floor(Math.random() * 1e9),
        name: u.name,
        full_name: u.repo || `${username}/${u.name}`,
        owner: { login: (u.repo && u.repo.split('/')[0]) || username },
        html_url: `https://github.com/${u.repo || `${username}/${u.name}`}`,
        description: u.description || html?.description || null,
        language: u.language || html?.language || null,
        stargazers_count: u.stars ?? html?.stargazers_count ?? 0,
        watchers_count: u.watchers ?? u.stars ?? 0,
        forks_count: u.forks ?? html?.forks_count ?? 0,
        open_issues_count: 0,
        default_branch: u.defaultBranch || 'main',
        license: null,
        created_at: u.createdAt || html?.created_at || new Date().toISOString(),
        updated_at: u.updatedAt || u.pushedAt || html?.updated_at || new Date().toISOString(),
      };
    });

  htmlRepos.forEach((h) => {
    if (!seen.has(h.name.toLowerCase())) merged.push(h);
  });
  return merged;
}

async function fetchSafe(url, asJson = false) {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; GitMetrics/1.0)' }, signal: AbortSignal.timeout(8000) });
    return res.ok ? { status: res.status, data: asJson ? await res.json() : await res.text() } : { status: res.status, data: null };
  } catch {
    return { status: 0, data: null };
  }
}

async function handlePublicGithubRequest(req, res) {
  const username = (new URL(req.url, 'http://localhost').searchParams.get('username') || '').trim();
  const reply = (code, body) => {
    res.statusCode = code;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(body));
  };

  if (!USERNAME_RE.test(username)) return reply(400, { error: 'INVALID_USERNAME' });

  const enc = encodeURIComponent(username);
  const [profileRes, unghUserRes, unghReposRes] = await Promise.all([
    fetchSafe(`https://github.com/${enc}`),
    fetchSafe(`https://ungh.cc/users/${enc}`, true),
    fetchSafe(`https://ungh.cc/users/${enc}/repos`, true),
  ]);

  if (profileRes.status === 404) return reply(404, { error: 'USER_NOT_FOUND' });

  const parsed = profileRes.data ? parseGithubProfileHtml(profileRes.data, username) : null;
  let htmlRepos = [];
  if (parsed) {
    const reposRes = await fetchSafe(parsed.isOrg ? `https://github.com/orgs/${enc}/repositories` : `https://github.com/${enc}?tab=repositories`);
    if (reposRes.data) htmlRepos = parseGithubReposHtml(reposRes.data, username);
  }

  const unghUser = unghUserRes.data?.user || null;
  if (!parsed && !unghUser) return reply(502, { error: 'BACKUP_UNAVAILABLE' });

  const repos = mergeUnghAndHtmlRepos(unghReposRes.data?.repos || [], htmlRepos, username);
  const user = parsed?.user || {
    login: unghUser.username || username,
    name: unghUser.name || username,
    avatar_url: `https://avatars.githubusercontent.com/${unghUser.username || username}`,
    html_url: `https://github.com/${unghUser.username || username}`,
    bio: null, location: null, company: null,
    public_repos: repos.length, followers: 0, following: 0,
    created_at: '2020-01-01T00:00:00Z',
  };

  if (unghUser?.name && user.name === username) user.name = unghUser.name;
  if (!user.public_repos && repos.length) user.public_repos = repos.length;
  return reply(200, { user, repos });
}

export function githubFallbackPlugin() {
  return {
    name: 'gitmetrics-github-fallback',
    configureServer(server) {
      server.middlewares.use('/api/gh-public', handlePublicGithubRequest);
    },
    configurePreviewServer(server) {
      server.middlewares.use('/api/gh-public', handlePublicGithubRequest);
    },
  };
}
