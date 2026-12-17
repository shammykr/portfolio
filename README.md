# Portfolio

The source of my personal site, [shammykr.github.io/portfolio](https://shammykr.github.io/portfolio/).

It is a static site built with [Astro](https://astro.build). The home page has featured case studies, experience, skills and education. A second page lists every public project I have, synced from the GitHub API at build time and filterable by area, language and text. The site sends almost no JavaScript and scores 100 on Lighthouse performance. Its pages are checked for WCAG 2.1 AA in CI, and a performance budget is enforced by another project of mine, [web-perf-guardrail](https://github.com/shammykr/web-perf-guardrail).

## Features

- **Featured case studies.** Eight projects, each with its own page covering the problem, the design decisions and measured results. They are Markdown files with a typed schema, so a typo in front matter fails the build instead of shipping a broken card.
- **Project archive synced from GitHub.** `/projects/` lists every public repo, plus private work that has a case study. A new repo shows up on the next build without any code change. It can be filtered by area, language and free text, and the filters are kept in the URL, so a filtered view can be shared as a link (for example `?cat=ml`).
- **Live stats without bot commits.** LeetCode counts and repo data are fetched during the build. The deploy workflow rebuilds the site every day, so the numbers stay current without an automated commit every few hours.
- **Command palette.** Press `Cmd+K`, `Ctrl+K` or `/` to jump to any section, case study or repo, download the resume, copy the email address or switch themes.
- **Light and dark themes.** The site follows the system setting on first visit, remembers the choice, and sets the theme before first paint so there is no flash.
- **Open Graph images.** A 1200x630 preview image is generated for every page at build time with satori, so shared links look right on LinkedIn, Slack and X.
- **Accessible by default.** A skip link, keyboard-operable tabs (WAI-ARIA tabs pattern with arrow keys), a palette built as a combobox and listbox, visible focus rings, and respect for `prefers-reduced-motion`.
- **Optional analytics.** Set `PLAUSIBLE_DOMAIN` as a repository variable to turn on Plausible, which uses no cookies. It is off by default.

## Architecture

```
                 build time                                         runtime
 ┌──────────────────────────────────────────────────────┐     ┌──────────────────────┐
 │ scripts/fetch-data.mjs                                │     │ GitHub Pages         │
 │   GitHub REST API ──► src/data/generated/github.json  │     │  static HTML + CSS   │
 │   LeetCode GraphQL ─► src/data/generated/leetcode.json│     │  ~10 KB of JS:       │
 │   (falls back to the committed copy on failure)       │     │   theme, tabs,       │
 │                                                       │     │   filters, palette   │
 │ astro build                                           │ ──► │                      │
 │   src/content/projects/*.md   case studies (zod)      │     └──────────────────────┘
 │   src/data/catalog.ts         repo -> area mapping    │
 │   src/data/site.ts            profile, experience...  │
 │   src/pages/og/[slug].png.ts  satori + resvg images   │
 └──────────────────────────────────────────────────────┘
```

### Where things live

| Path | What it holds |
|---|---|
| `src/data/site.ts` | Everything about me that is not a project: hero text, the "Now" list, experience, skills, education and publications |
| `src/content/projects/` | One Markdown file per featured case study. The schema is in `src/content.config.ts` |
| `src/data/catalog.ts` | Which area each GitHub repo belongs to, which are in progress or coursework, which are hidden, plus work with no public repo |
| `src/data/generated/` | Data fetched at build time. Committed, so the site builds offline |
| `src/lib/projects.ts` | Merges GitHub data, the catalog and case studies into one list for the archive |
| `src/components/` | Nav, footer, command palette, project card, experience tabs, LeetCode card, icons |
| `src/pages/` | Home, archive, case study template, 404, and the Open Graph image endpoint |
| `scripts/` | Data fetch and the catalog consistency check |
| `tests/` | Playwright end-to-end tests and axe accessibility scans |

## Running it locally

Requires Node.js 22.23 or newer (see `.nvmrc`).

```bash
npm install
npm run dev            # http://localhost:4321/portfolio/
```

Other commands:

| Command | What it does |
|---|---|
| `npm run data` | Fetches GitHub and LeetCode data into `src/data/generated/` |
| `npm run build` | Fetches data, then builds the site into `dist/` |
| `npm run build:offline` | Builds from the committed data without fetching |
| `npm run preview` | Serves `dist/` at http://localhost:4321/portfolio/ |
| `npm run check` | `astro check` (types) plus the catalog check |
| `npm test` | Playwright tests on desktop and mobile, including WCAG 2.1 AA scans in both themes. Build first. The first run needs `npx playwright install chromium` |
| `npm run links` | Checks every internal link (run `npm run preview` first) |

## Common changes

**Add a case study.** Create `src/content/projects/<slug>.md`. Copy the front matter from an existing one: title, summary, order, repo, stack, categories and two to four highlights. Write the body in Markdown. Use only numbers that come from the project's own README or benchmarks.

**Put a new repo in the right area.** New repos appear automatically under "Other". To place one, add a line to `catalog` in `src/data/catalog.ts`. `npm run check` lists any repo that is missing from the catalog.

**Hide a repo.** Add it to the catalog with `hidden: true`.

**Update experience, skills or the "Now" list.** Edit `src/data/site.ts`. Change the `now.updated` month when you change the list.

**Replace the resume.** Overwrite `public/Shammy_Kumar_Resume.pdf`. A copy also lives at `public/assets/Shammy_MSCE2027.pdf`, because that was the old URL and it may already be in job applications.

**Move to a custom domain.** Set the repository variables `SITE_URL` (for example `https://shammykr.dev`) and `BASE_PATH` (`/`), add the domain in the Pages settings, and update `public/robots.txt`. Nothing in the code is tied to the `/portfolio` path.

## CI and deployment

`.github/workflows/ci.yml` runs on every pull request and push to `main`:

1. **Check:** fetches data, runs `astro check` and the catalog check, then builds.
2. **End-to-end and accessibility:** Playwright tests against the production build, on a desktop and a mobile viewport. They cover every section, the theme toggle, tabs, archive filters, the command palette, the 404 page, Open Graph images and the LeetCode ring math, and an axe WCAG 2.1 AA scan of every page type in both themes.
3. **Links:** every internal link. External links (GitHub repos, demos, the Springer paper) are checked weekly, so a dead link is noticed without making pull requests flaky.
4. **Performance budget:** builds web-perf-guardrail, audits three pages with Lighthouse, and fails if LCP, CLS or INP goes over `perf-budget.json`. The HTML report is uploaded as an artifact.

`.github/workflows/deploy.yml` builds and publishes to GitHub Pages on every push to `main`, and once a day to refresh the data. The Pages source must be set to **GitHub Actions** in the repository settings.

### Current numbers

From a local run of web-perf-guardrail against the production build:

| Page | LCP | CLS | INP | Lighthouse performance |
|---|---:|---:|---:|---:|
| Home | 1053 ms | 0.000 | 27 ms | 100 |
| All projects | 901 ms | 0.000 | 16 ms | 100 |
| Case study | 751 ms | 0.054 | 12 ms | 100 |

## History

The first version (2025) was a single hand-written HTML page with a GitHub Action that committed LeetCode stats every few days. Version 2 moved to Astro to make projects data instead of markup, as the number of projects grew from 4 on the page to more than 60 on GitHub.
