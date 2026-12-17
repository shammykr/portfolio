import { getCollection, type CollectionEntry } from 'astro:content';
import github from '../data/generated/github.json';
import { catalog, extras, type Category, type Status } from '../data/catalog';

export type Featured = CollectionEntry<'projects'>;

export type ArchiveItem = {
  id: string;
  title: string;
  description: string;
  url: string | null;
  homepage: string | null;
  language: string | null;
  stars: number;
  pushedAt: string | null;
  categories: Category[];
  status: Status | 'in-production' | null;
  /** Slug of the case study page, if this project has one. */
  caseStudy: string | null;
};

export async function getFeatured(): Promise<Featured[]> {
  const entries = await getCollection('projects');
  return entries.sort((a, b) => a.data.order - b.data.order);
}

/** Every project for the archive: public GitHub repos, private case studies and extras. */
export async function getArchive(): Promise<ArchiveItem[]> {
  const featured = await getFeatured();
  const byRepo = new Map(featured.filter((f) => f.data.repo).map((f) => [f.data.repo!, f]));

  const fromGithub: ArchiveItem[] = github.repos
    .filter((r) => !catalog[r.name]?.hidden)
    .map((r) => {
      const entry = catalog[r.name];
      const study = byRepo.get(r.name);
      return {
        id: r.name,
        title: entry?.title ?? study?.data.title ?? r.name,
        description: entry?.description || study?.data.summary || r.description || 'No description yet.',
        url: r.url,
        homepage: r.homepage,
        language: r.language,
        stars: r.stars,
        pushedAt: r.pushedAt,
        categories: entry?.categories?.length ? entry.categories : ['other'],
        status: entry?.status ?? null,
        caseStudy: study?.id ?? null,
      };
    });

  const privateStudies: ArchiveItem[] = featured
    .filter((f) => !f.data.repo)
    .map((f) => ({
      id: f.id,
      title: f.data.title,
      description: f.data.summary,
      url: null,
      homepage: f.data.demo ?? null,
      language: f.data.stack[0] ?? null,
      stars: 0,
      pushedAt: null,
      categories: f.data.categories,
      status: f.data.status === 'in-production' ? 'in-production' : null,
      caseStudy: f.id,
    }));

  const extraItems: ArchiveItem[] = extras.map((e) => ({
    id: e.name,
    title: e.title,
    description: e.description,
    url: null,
    homepage: null,
    language: e.language,
    stars: 0,
    pushedAt: null,
    categories: e.categories,
    status: null,
    caseStudy: null,
  }));

  return [...privateStudies, ...fromGithub, ...extraItems];
}
