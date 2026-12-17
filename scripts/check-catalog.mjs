// Sanity checks that the schema in content.config.ts cannot express:
//  - every featured case study's `repo` exists in the GitHub data
//  - every public repo is listed in src/data/catalog.ts (warning only)
// Run with `npm run check`. Exits 1 on errors.
import { readFile, readdir } from 'node:fs/promises';

const github = JSON.parse(await readFile(new URL('../src/data/generated/github.json', import.meta.url), 'utf8'));
const catalogSrc = await readFile(new URL('../src/data/catalog.ts', import.meta.url), 'utf8');
const repoNames = new Set(github.repos.map((r) => r.name));
const errors = [];
const warnings = [];

const dir = new URL('../src/content/projects/', import.meta.url);
for (const file of await readdir(dir)) {
  if (!file.endsWith('.md')) continue;
  const text = await readFile(new URL(file, dir), 'utf8');
  const repo = text.match(/^repo:\s*(\S+)/m)?.[1];
  if (repo && !repoNames.has(repo)) errors.push(`${file}: repo "${repo}" is not a public repo of ${github.user}`);
}

for (const name of repoNames) {
  const listed = new RegExp(`^\\s*(?:'${name}'|"${name}"|${name.replace(/[-.]/g, '\\$&')})\\s*:`, 'm').test(catalogSrc);
  if (!listed) warnings.push(`repo "${name}" is not in src/data/catalog.ts, so it is listed under "Other"`);
}

warnings.forEach((w) => console.warn(`warning: ${w}`));
errors.forEach((e) => console.error(`error: ${e}`));
console.log(`catalog check: ${repoNames.size} repos, ${errors.length} errors, ${warnings.length} warnings`);
process.exit(errors.length ? 1 : 0);
