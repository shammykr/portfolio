// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// The site is served from GitHub Pages at https://shammykr.github.io/portfolio/.
// To move it to a custom domain, set SITE_URL=https://example.dev and BASE_PATH=/
// in the deploy workflow; nothing else in the code needs to change.
// `||` and not `??`: GitHub Actions passes an unset repository variable as an empty
// string, and an empty SITE_URL makes Astro fail with "Invalid URL".
const site = process.env.SITE_URL || 'https://shammykr.github.io';
const base = process.env.BASE_PATH || '/portfolio';

export default defineConfig({
  site,
  base,
  trailingSlash: 'ignore',
  integrations: [sitemap()],
  build: { format: 'directory' },
  markdown: {
    // Two code themes, switched by CSS with the site theme (see global.css).
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: false },
  },
});
