import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

export type Project = {
  name: string;
  featured?: boolean;
  public?: boolean;
  summary: string;
  detail?: string;
  stack?: string[];
  repo?: string;
  extra_repos?: string[];
  demo?: string;
  preview?: string;
  stats?: { stars: number; pushed: string } | null;
};

const career = parse(readFileSync(new URL('../../career.yaml', import.meta.url), 'utf8'));
const owner = (career.profile.links.github as string).split('/').pop();

// Live repo stats at build time. Works without a token (60 req/h);
// in GitHub Actions the GITHUB_TOKEN raises the limit. Offline → no stats.
async function repoStats(repo: string) {
  try {
    const headers: Record<string, string> = { Accept: 'application/vnd.github+json' };
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    const res = await fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers });
    if (!res.ok) return null;
    const j = await res.json();
    return { stars: j.stargazers_count as number, pushed: (j.pushed_at as string).slice(0, 10) };
  } catch {
    return null;
  }
}

const projects: Project[] = await Promise.all(
  (career.projects as Project[])
    .filter((p) => p.public)
    .map(async (p) => ({ ...p, stats: p.repo ? await repoStats(p.repo) : null })),
);

async function userStats() {
  try {
    const headers: Record<string, string> = { Accept: 'application/vnd.github+json' };
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    const res = await fetch(`https://api.github.com/users/${owner}`, { headers });
    if (!res.ok) return null;
    const j = await res.json();
    return { repos: j.public_repos as number, avatar: j.avatar_url as string };
  } catch {
    return null;
  }
}

const gh = await userStats();
// GitHub profile photo: always the current one, since it's fetched at every (nightly) build.
const avatar = gh?.avatar ? `${gh.avatar}&s=480` : `https://github.com/${owner}.png?size=480`;
const firstYear = Math.min(...(career.experience as { start: number }[]).map((e) => Number(e.start)));
const yearsShipping = new Date().getFullYear() - firstYear;

export const data = { ...career, owner, projects, avatar, repoCount: gh?.repos ?? null, yearsShipping };
