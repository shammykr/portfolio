// Fetches the data the site is built from and writes it to src/data/generated/.
//
//   github.json    public, non-fork repos of the GitHub user (description, language,
//                  stars, homepage, topics, last push)
//   leetcode.json  solved-problem counts from LeetCode's public GraphQL endpoint
//
// Both files are committed. If a fetch fails (no network, rate limit, LeetCode
// blocking the request), the committed copy is kept and the build still succeeds,
// so a flaky upstream can never take the site down. In CI, GITHUB_TOKEN raises the
// GitHub API rate limit from 60 to 5,000 requests an hour.

import { readFile, writeFile } from 'node:fs/promises';

const GITHUB_USER = process.env.GITHUB_USER ?? 'shammykr';
const LEETCODE_USER = process.env.LEETCODE_USER ?? 'shammykr';
const OUT = new URL('../src/data/generated/', import.meta.url);

async function fetchGithub() {
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-build' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  const repos = [];
  for (let page = 1; page < 10; page++) {
    const res = await fetch(
      `https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&type=owner&sort=pushed&page=${page}`,
      { headers, signal: AbortSignal.timeout(20_000) },
    );
    if (!res.ok) throw new Error(`GitHub API ${res.status} ${res.statusText}`);
    const batch = await res.json();
    repos.push(...batch);
    if (batch.length < 100) break;
  }

  return {
    fetchedAt: new Date().toISOString(),
    user: GITHUB_USER,
    repos: repos
      .filter((r) => !r.fork && !r.private)
      .map((r) => ({
        name: r.name,
        description: r.description ?? '',
        url: r.html_url,
        homepage: r.homepage || null,
        language: r.language ?? null,
        stars: r.stargazers_count,
        topics: r.topics ?? [],
        archived: r.archived,
        createdAt: r.created_at,
        pushedAt: r.pushed_at,
      })),
  };
}

const LEETCODE_QUERY = `
query userProblemsSolved($username: String!) {
  allQuestionsCount { difficulty count }
  matchedUser(username: $username) {
    submitStatsGlobal { acSubmissionNum { difficulty count } }
  }
}`;

async function fetchLeetcode() {
  const res = await fetch('https://leetcode.com/graphql', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'Mozilla/5.0 (portfolio build)',
      Referer: 'https://leetcode.com/',
    },
    body: JSON.stringify({ query: LEETCODE_QUERY, variables: { username: LEETCODE_USER } }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`LeetCode ${res.status} ${res.statusText}`);
  const { data } = await res.json();
  if (!data?.matchedUser) throw new Error('LeetCode user not found, or the request was blocked');

  const toMap = (items) =>
    Object.fromEntries((items ?? []).map((x) => [String(x.difficulty).toLowerCase(), Number(x.count)]));
  const solved = toMap(data.matchedUser.submitStatsGlobal?.acSubmissionNum);
  const totals = toMap(data.allQuestionsCount);

  return {
    fetchedAt: new Date().toISOString(),
    username: LEETCODE_USER,
    solved: { all: solved.all ?? 0, easy: solved.easy ?? 0, medium: solved.medium ?? 0, hard: solved.hard ?? 0 },
    totals: { all: totals.all ?? 0, easy: totals.easy ?? 0, medium: totals.medium ?? 0, hard: totals.hard ?? 0 },
  };
}

async function refresh(file, fetcher) {
  const target = new URL(file, OUT);
  try {
    const data = await fetcher();
    await writeFile(target, JSON.stringify(data, null, 2) + '\n');
    console.log(`[data] ${file}: updated`);
  } catch (err) {
    try {
      await readFile(target);
      console.warn(`[data] ${file}: fetch failed (${err.message}); keeping the committed copy`);
    } catch {
      throw new Error(`[data] ${file}: fetch failed and there is no committed copy: ${err.message}`);
    }
  }
}

await refresh('github.json', fetchGithub);
await refresh('leetcode.json', fetchLeetcode);
