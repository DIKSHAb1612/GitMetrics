// fallbackProfiles.js — Built-in offline demo snapshots & avatar error helper

export const SAMPLE_USERNAMES = ['torvalds', 'gaearon', 'octocat', 'vercel'];

const repo = (id, owner, name, description, language, stars, forks, year, updated) => ({
  id,
  name,
  full_name: `${owner}/${name}`,
  owner: { login: owner },
  html_url: `https://github.com/${owner}/${name}`,
  description,
  language,
  stargazers_count: stars,
  watchers_count: stars,
  forks_count: forks,
  open_issues_count: 10,
  default_branch: 'main',
  license: { name: 'MIT License', spdx_id: 'MIT' },
  created_at: `${year}-04-15T10:00:00Z`,
  updated_at: updated,
});

const PROFILES = {
  torvalds: {
    user: { login: 'torvalds', name: 'Linus Torvalds', avatar_url: 'https://avatars.githubusercontent.com/torvalds', html_url: 'https://github.com/torvalds', bio: 'Creator of Linux and Git.', location: 'Portland, OR', company: 'Linux Foundation', public_repos: 8, followers: 225000, following: 0, created_at: '2011-09-03T15:26:22Z' },
    repos: [
      repo(90101, 'torvalds', 'linux', 'Linux kernel source tree', 'C', 185000, 54000, 2011, '2025-11-10T10:00:00Z'),
      repo(90102, 'torvalds', 'uemacs', 'Random version of microemacs', 'C', 1350, 220, 2018, '2025-02-18T10:00:00Z'),
      repo(90103, 'torvalds', 'test-tlb', 'TLB cache timing test utility', 'C', 690, 175, 2017, '2023-05-09T10:00:00Z'),
      repo(90104, 'torvalds', 'GuitarPedal', 'Experimental audio DSP firmware', 'C++', 520, 35, 2022, '2024-03-20T10:00:00Z'),
      repo(90105, 'torvalds', '1590A', 'Guitar pedal CAD and sketches', 'Shell', 440, 29, 2020, '2023-09-11T10:00:00Z'),
    ],
  },
  gaearon: {
    user: { login: 'gaearon', name: 'Dan Abramov', avatar_url: 'https://avatars.githubusercontent.com/gaearon', html_url: 'https://github.com/gaearon', bio: 'Working on React and open source web tooling.', location: 'London, UK', company: 'Bluesky', public_repos: 265, followers: 88000, following: 175, created_at: '2011-05-25T18:18:31Z' },
    repos: [
      repo(90201, 'gaearon', 'normalizr', 'Normalizes nested JSON according to a schema', 'JavaScript', 21300, 1180, 2014, '2022-03-19T10:00:00Z'),
      repo(90202, 'gaearon', 'react-dnd', 'Drag and Drop for React', 'TypeScript', 20800, 1960, 2014, '2024-01-15T10:00:00Z'),
      repo(90203, 'gaearon', 'redux-devtools', 'DevTools for Redux with hot reloading', 'TypeScript', 14100, 1280, 2015, '2024-04-02T10:00:00Z'),
      repo(90204, 'gaearon', 'overreacted.io', 'Personal blog by Dan Abramov', 'JavaScript', 7600, 1450, 2018, '2025-10-05T10:00:00Z'),
      repo(90205, 'gaearon', 'rsc-experiments', 'Experiments with React Server Components', 'TypeScript', 1650, 145, 2023, '2025-04-28T10:00:00Z'),
    ],
  },
  octocat: {
    user: { login: 'octocat', name: 'The Octocat', avatar_url: 'https://avatars.githubusercontent.com/octocat', html_url: 'https://github.com/octocat', bio: 'GitHub mascot and open-source test profile.', location: 'San Francisco', company: 'GitHub', public_repos: 8, followers: 15800, following: 9, created_at: '2011-01-25T18:44:36Z' },
    repos: [
      repo(90301, 'octocat', 'Spoon-Knife', 'This repo is for demonstration purposes only.', 'HTML', 12700, 147000, 2011, '2025-11-01T10:00:00Z'),
      repo(90302, 'octocat', 'Hello-World', 'My first repository on GitHub!', 'JavaScript', 2700, 2350, 2011, '2025-10-18T10:00:00Z'),
      repo(90303, 'octocat', 'octocat.github.io', 'Personal GitHub Pages showcase site', 'CSS', 890, 430, 2014, '2024-07-04T10:00:00Z'),
      repo(90304, 'octocat', 'linguist', 'Language Savant for detecting file types', 'Ruby', 620, 210, 2016, '2024-02-19T10:00:00Z'),
      repo(90305, 'octocat', 'hello-worId', 'Demo repository with mixed examples', 'Python', 290, 95, 2015, '2023-08-22T10:00:00Z'),
    ],
  },
  facebook: {
    user: { login: 'facebook', name: 'Meta', avatar_url: 'https://avatars.githubusercontent.com/facebook', html_url: 'https://github.com/facebook', bio: 'Building community through open source technology.', location: 'Menlo Park, CA', company: 'Meta', public_repos: 135, followers: 24500, following: 0, created_at: '2009-04-02T03:35:22Z' },
    repos: [
      repo(90401, 'facebook', 'react', 'The library for web and native user interfaces.', 'JavaScript', 231000, 47400, 2013, '2025-11-15T10:00:00Z'),
      repo(90402, 'facebook', 'react-native', 'A framework for building native apps using React', 'C++', 120000, 24500, 2015, '2025-11-14T10:00:00Z'),
      repo(90403, 'facebook', 'docusaurus', 'Easy to maintain open source documentation sites.', 'TypeScript', 57500, 8800, 2017, '2025-11-08T10:00:00Z'),
      repo(90404, 'facebook', 'jest', 'Delightful JavaScript Testing.', 'TypeScript', 44500, 6550, 2013, '2025-09-20T10:00:00Z'),
      repo(90405, 'facebook', 'folly', 'An open-source C++ library by Facebook.', 'C++', 28900, 5600, 2012, '2025-10-30T10:00:00Z'),
    ],
  },
  google: {
    user: { login: 'google', name: 'Google', avatar_url: 'https://avatars.githubusercontent.com/google', html_url: 'https://github.com/google', bio: 'Google Open Source', location: 'Mountain View, CA', company: 'Google LLC', public_repos: 2600, followers: 42000, following: 0, created_at: '2012-01-18T01:30:18Z' },
    repos: [
      repo(90501, 'google', 'protobuf', 'Protocol Buffers - Google data format', 'C++', 66100, 15500, 2014, '2025-11-12T10:00:00Z'),
      repo(90502, 'google', 'material-design-icons', 'Material Design icons by Google', 'CSS', 50900, 9600, 2014, '2025-09-25T10:00:00Z'),
      repo(90503, 'google', 'guava', 'Google core libraries for Java', 'Java', 50300, 11000, 2014, '2025-11-11T10:00:00Z'),
      repo(90504, 'google', 'zx', 'A tool for writing better scripts', 'TypeScript', 43200, 1140, 2021, '2025-11-04T10:00:00Z'),
      repo(90505, 'google', 'jax', 'Composable transformations of Python+NumPy programs', 'Python', 31200, 2900, 2018, '2025-11-14T10:00:00Z'),
    ],
  },
  vercel: {
    user: { login: 'vercel', name: 'Vercel', avatar_url: 'https://avatars.githubusercontent.com/vercel', html_url: 'https://github.com/vercel', bio: 'Develop. Preview. Ship. Creators of Next.js.', location: 'San Francisco, CA', company: 'Vercel Inc.', public_repos: 168, followers: 18500, following: 0, created_at: '2015-10-08T18:30:00Z' },
    repos: [
      repo(90601, 'vercel', 'next.js', 'The React Framework', 'JavaScript', 128000, 27400, 2016, '2025-11-16T10:00:00Z'),
      repo(90602, 'vercel', 'hyper', 'A terminal built on web technologies', 'TypeScript', 43900, 3550, 2016, '2025-08-05T10:00:00Z'),
      repo(90603, 'vercel', 'swr', 'React Hooks for Data Fetching', 'TypeScript', 30800, 1280, 2019, '2025-10-20T10:00:00Z'),
      repo(90604, 'vercel', 'turborepo', 'Build system optimized for JS and TS', 'Rust', 26900, 1950, 2021, '2025-11-14T10:00:00Z'),
      repo(90605, 'vercel', 'ai', 'Build AI-powered apps with React and Vue', 'TypeScript', 11200, 1750, 2023, '2025-11-15T10:00:00Z'),
    ],
  },
  netlify: {
    user: { login: 'netlify', name: 'Netlify', avatar_url: 'https://avatars.githubusercontent.com/netlify', html_url: 'https://github.com/netlify', bio: 'Build, deploy, and scale modern web projects.', location: 'San Francisco, CA', company: 'Netlify', public_repos: 290, followers: 2400, following: 0, created_at: '2014-06-12T21:14:00Z' },
    repos: [
      repo(90701, 'netlify', 'netlify-cms', 'A Git-based CMS for Static Site Generators', 'JavaScript', 17800, 2900, 2016, '2024-07-12T10:00:00Z'),
      repo(90702, 'netlify', 'gotrue', 'An authentication API for managing users and tokens', 'Go', 3200, 410, 2017, '2024-12-03T10:00:00Z'),
      repo(90703, 'netlify', 'cli', 'Netlify Command Line Interface', 'TypeScript', 3050, 590, 2018, '2025-11-14T10:00:00Z'),
      repo(90704, 'netlify', 'build', 'Netlify Build runs build commands and plugins', 'JavaScript', 910, 210, 2019, '2025-11-05T10:00:00Z'),
      repo(90705, 'netlify', 'edge-functions', 'Examples and tooling for Netlify Edge Functions', 'TypeScript', 430, 52, 2022, '2025-09-14T10:00:00Z'),
    ],
  },
};

export function getFallbackBundle(username) {
  const entry = PROFILES[(username || '').trim().toLowerCase()];
  if (!entry) return null;
  return { user: { ...entry.user }, repos: entry.repos.map((r) => ({ ...r })) };
}

export function onAvatarError(e, label = 'G') {
  e.currentTarget.onerror = null;
  const ch = (label || 'G').trim().charAt(0).toUpperCase();
  const letter = /^[A-Z0-9]$/.test(ch) ? ch : 'G';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><rect width="120" height="120" rx="60" fill="#238be6"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#fff" font-family="Arial,sans-serif" font-size="52" font-weight="700">${letter}</text></svg>`;
  e.currentTarget.src = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
