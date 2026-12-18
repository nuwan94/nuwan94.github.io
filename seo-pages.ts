import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';

const SITE = 'https://nuwan.dev';
const NAME = 'Nuwan Alawatta';

type Page = { path: string; title: string; description: string };

const sections: Page[] = [
  {
    path: '/skills',
    title: `Skills — ${NAME}`,
    description:
      'Frontend, backend, databases, cloud and DevOps, AI tooling and the practices Nuwan Alawatta works with: Java, Spring Boot, React, TypeScript, AWS and more.',
  },
  {
    path: '/experience',
    title: `Experience — ${NAME}`,
    description:
      'Work history of Nuwan Alawatta: Cut+Dry, Sysco LABS (Associate Technical Lead), Zone24x7 and freelance web development, with recommendations from teammates.',
  },
  {
    path: '/education',
    title: `Education — ${NAME}`,
    description: 'Education of Nuwan Alawatta, BSc (Hons) in Software Engineering at the University of Kelaniya.',
  },
  {
    path: '/projects',
    title: `Projects — ${NAME}`,
    description:
      'Work, client, side and university projects by Nuwan Alawatta, each with a case study: what was built, the stack, highlights and outcomes.',
  },
  {
    path: '/recruiter',
    title: `Recruiter summary — ${NAME}`,
    description:
      'One-page summary of Nuwan Alawatta for recruiters: role sought, availability, core stack, experience, key projects and how to get in touch.',
  },
  {
    path: '/articles',
    title: `Articles — ${NAME}`,
    description: 'Articles by Nuwan Alawatta on software architecture and web development.',
  },
  {
    path: '/contact',
    title: `Contact — ${NAME}`,
    description: 'Get in touch with Nuwan Alawatta by email, LinkedIn or GitHub, or download the CV.',
  },
];

const slug = (headline: string) =>
  headline
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

// One page per Markdown article, from its frontmatter.
function articlePages(root: string): Page[] {
  const dir = path.join(root, 'src/content/articles');
  return fs.readdirSync(dir).map((file) => {
    const src = fs.readFileSync(path.join(dir, file), 'utf8');
    const field = (k: string) =>
      src.match(new RegExp(`^${k}:\\s*(.*)$`, 'm'))?.[1].trim().replace(/^(['"])(.*)\1$/, '$2') ?? '';
    return {
      path: `/articles/${file.replace(/\.md$/, '')}`,
      title: `${field('title')} — ${NAME}`,
      description: field('description'),
    };
  });
}

// Reads headline + description pairs straight from the data file, which can't
// be imported here because it pulls in images and videos.
function projectPages(root: string): Page[] {
  const src = fs.readFileSync(path.join(root, 'src/data/projects.ts'), 'utf8');
  const re = /headline: (['"])((?:\\.|(?!\1).)*)\1,[\s\S]*?description:\s*(['"])((?:\\.|(?!\3).)*)\3/g;
  return [...src.matchAll(re)]
    .filter((m) => !/\bhidden: true\b/.test(m[0]))
    .map((m) => {
      const headline = m[2].replace(/\\(.)/g, '$1');
      return {
        path: `/projects/${slug(headline)}`,
        title: `${headline} — ${NAME}`,
        description: m[4].replace(/\\(.)/g, '$1'),
      };
    });
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function render(html: string, page: Page) {
  const url = `${SITE}${page.path}`;
  const title = esc(page.title);
  const desc = esc(page.description.length > 300 ? `${page.description.slice(0, 297)}…` : page.description);
  return html
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
    .replace(/(<meta (?:name|property)="(?:og:|twitter:)?title" content=")[^"]*/g, `$1${title}`)
    .replace(/(<meta (?:name|property)="(?:og:|twitter:)?description" content=")[^"]*/g, `$1${desc}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`);
}

// After the build, writes a copy of index.html for every route (skills.html,
// projects/cut-dry.html, ...) with its own title, description and canonical URL,
// so GitHub Pages serves each with a 200 and crawlers see the right tags. Also
// writes sitemap.xml.
export function seoPages(): Plugin {
  let root = '';
  let outDir = '';
  return {
    name: 'seo-pages',
    apply: 'build',
    configResolved(config) {
      root = config.root;
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const html = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8');
      const pages = [...sections, ...projectPages(root), ...articlePages(root)];
      for (const page of pages) {
        const file = path.join(outDir, `${page.path.slice(1)}.html`);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, render(html, page));
      }
      const today = new Date().toISOString().slice(0, 10);
      const urls = ['/', ...pages.map((p) => p.path)]
        .map((p) => `  <url><loc>${SITE}${p === '/' ? '/' : p}</loc><lastmod>${today}</lastmod></url>`)
        .join('\n');
      fs.writeFileSync(
        path.join(outDir, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      );
    },
  };
}
