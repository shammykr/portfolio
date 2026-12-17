// Open Graph images (1200x630), generated at build time with satori and resvg.
// One for the home page, one for the archive and one per case study, so links
// shared on LinkedIn, Slack or X show a proper preview card.
import type { APIRoute, GetStaticPaths } from 'astro';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { getArchive, getFeatured } from '../../lib/projects';
import { profile } from '../../data/site';

type Card = { eyebrow: string; title: string; subtitle: string; chips: string[] };

export const getStaticPaths: GetStaticPaths = async () => {
  const featured = await getFeatured();
  const archive = await getArchive();
  const cards: { slug: string; card: Card }[] = [
    {
      slug: 'index',
      card: {
        eyebrow: profile.badge,
        title: profile.name,
        subtitle: 'Software Engineer: backend systems, infrastructure and ML tooling.',
        chips: ['Go', 'Java', 'Python', 'C++', 'TypeScript', 'Kubernetes'],
      },
    },
    {
      slug: 'projects',
      card: {
        eyebrow: `${profile.name} | Archive`,
        title: `All ${archive.length} projects`,
        subtitle: 'Systems, distributed infrastructure, ML, web and developer tooling.',
        chips: ['Filter by area', 'Search', 'Synced from GitHub'],
      },
    },
    ...featured.map((f) => ({
      slug: f.id,
      card: {
        eyebrow: `${profile.name} | Case study`,
        title: f.data.title,
        subtitle: f.data.summary,
        chips: f.data.highlights.map((h) => `${h.value} ${h.label}`).slice(0, 3),
      },
    })),
  ];
  return cards.map(({ slug, card }) => ({ params: { slug }, props: { card } }));
};

const fontDir = join(process.cwd(), 'node_modules/@fontsource/inter/files');
const fonts = Promise.all([
  readFile(join(fontDir, 'inter-latin-400-normal.woff')),
  readFile(join(fontDir, 'inter-latin-700-normal.woff')),
]);

// satori takes React-element-shaped objects; this helper keeps them readable without JSX.
const h = (type: string, style: Record<string, unknown>, children?: unknown) => ({
  type,
  props: { style, children },
});

export const GET: APIRoute = async ({ props }) => {
  const { card } = props as { card: Card };
  const [regular, bold] = await fonts;

  const tree = h(
    'div',
    {
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '64px 72px',
      background: 'linear-gradient(135deg, #0b1120 0%, #111a2e 55%, #1b1740 100%)',
      color: '#e7edf6',
      fontFamily: 'Inter',
    },
    [
      h('div', { display: 'flex', fontSize: 26, color: '#5cc8ff', letterSpacing: 1 }, card.eyebrow),
      h('div', { display: 'flex', flexDirection: 'column', gap: 20 }, [
        h(
          'div',
          { display: 'flex', fontSize: card.title.length > 32 ? 60 : 76, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 },
          card.title,
        ),
        h(
          'div',
          { display: 'flex', fontSize: 30, color: '#9fb0c8', lineHeight: 1.35, maxWidth: 1000 },
          card.subtitle.length > 150 ? `${card.subtitle.slice(0, 147)}...` : card.subtitle,
        ),
      ]),
      h('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }, [
        h(
          'div',
          { display: 'flex', gap: 12, flexWrap: 'wrap', maxWidth: 900 },
          card.chips.map((c) =>
            h(
              'div',
              {
                display: 'flex',
                fontSize: 22,
                padding: '8px 18px',
                borderRadius: 999,
                border: '1px solid rgba(148,163,184,0.35)',
                background: 'rgba(92,200,255,0.1)',
                color: '#cfe3f7',
              },
              c,
            ),
          ),
        ),
        h('div', { display: 'flex', fontSize: 24, color: '#7d8ea8' }, `github.com/${profile.githubUser}`),
      ]),
    ],
  );

  const svg = await satori(tree as Parameters<typeof satori>[0], {
    width: 1200,
    height: 630,
    fonts: [
      { name: 'Inter', data: regular, weight: 400, style: 'normal' },
      { name: 'Inter', data: bold, weight: 700, style: 'normal' },
    ],
  });
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
