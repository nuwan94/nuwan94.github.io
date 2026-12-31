import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build, type Plugin } from 'vite';

const SITE = 'https://nuwan.dev';
const NAME = 'Nuwan Alawatta';

// date: set on articles. image: public/og/<name>.jpg, made by scripts/og.ts.
type Page = { path: string; title: string; description: string; date?: string };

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
    title: `Hire ${NAME} — Remote Full-Stack Engineer, Sri Lanka`,
    description:
      'One-page summary for recruiters: remote full-stack or backend engineer in Sri Lanka, also open to Singapore. Java, Spring Boot, React and AWS, available now.',
  },
  {
    path: '/articles',
    title: `Articles — ${NAME}`,
    description: 'Articles by Nuwan Alawatta on software architecture and web development.',
  },
  {
    path: '/contact',
    title: `Contact — ${NAME}`,
    description:
      'Hiring for a remote role? Contact Nuwan Alawatta in Sri Lanka, book a call, request the CV and see how many working hours your time zone shares.',
  },
];

const slug = (headline: string) =>
  headline
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

// "January 15, 2024" or "2024-01-15" -> "2024-01-15", the form search engines read.
const isoDate = (d: string) => (/^\d{4}-/.test(d) ? d : new Date(`${d} UTC`).toISOString().slice(0, 10));

// One page per Markdown article, from its frontmatter.
export function articlePages(root: string): Page[] {
  const dir = path.join(root, 'src/content/articles');
  return fs.readdirSync(dir).map((file) => {
    const src = fs.readFileSync(path.join(dir, file), 'utf8');
    const field = (k: string) =>
      src
        .match(new RegExp(`^${k}:\\s*(.*)$`, 'm'))?.[1]
        .trim()
        .replace(/^(['"])(.*)\1$/, '$2') ?? '';
    return {
      path: `/articles/${file.replace(/\.md$/, '')}`,
      title: `${field('title')} — ${NAME}`,
      description: field('description'),
      date: isoDate(field('pubDate')),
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

// /projects/cut-dry -> projects-cut-dry.jpg
export const previewName = (page: string) => `${page.slice(1).replaceAll('/', '-')}.jpg`;

// The page's own HTML goes where index.html has <!--page-->.
const fill = (html: string, body: string) =>
  html.replace('<div id="root"><!--page--></div>', () => `<div id="root" data-static>${body}</div>`);

// The Person block in index.html, wrapped for the page it's on: the home page is
// their profile, an article is something they wrote.
function structured(html: string, page?: Page) {
  return html.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (_, open, json, close) => {
    const { '@context': context, ...rest } = JSON.parse(json);
    const person = { '@id': `${SITE}/#me`, ...rest };
    const graph: object[] = page
      ? [person]
      : [
          { '@type': 'WebSite', url: `${SITE}/`, name: NAME },
          { '@type': 'ProfilePage', url: `${SITE}/`, mainEntity: person },
        ];
    if (page?.date) {
      graph.push({
        '@type': 'BlogPosting',
        headline: page.title.replace(` — ${NAME}`, ''),
        description: page.description,
        datePublished: page.date,
        url: `${SITE}${page.path}`,
        image: html.match(/<meta property="og:image" content="([^"]*)/)?.[1],
        author: { '@id': person['@id'] },
      });
    }
    // "<" is escaped so text can't close the script tag.
    const out = JSON.stringify({ '@context': context, '@graph': graph }).replace(/</g, '\\u003c');
    return `${open}${out}${close}`;
  });
}

function render(html: string, page: Page, hasPreview: boolean) {
  const url = `${SITE}${page.path}`;
  const title = esc(page.title);
  const desc = esc(page.description.length > 300 ? `${page.description.slice(0, 297)}…` : page.description);
  if (hasPreview) {
    html = html
      .replaceAll(`${SITE}/og-image.jpg" />`, `${SITE}/og/${previewName(page.path)}" />`)
      .replace(/(<meta property="og:image:alt" content=")[^"]*/, `$1${title}`);
  }
  if (page.date) {
    html = html.replace(
      '<meta property="og:type" content="website" />',
      `<meta property="og:type" content="article" />\n    <meta property="article:published_time" content="${esc(page.date)}" />`,
    );
  }
  return structured(html, page)
    .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
    .replace(/(<meta (?:name|property)="(?:og:|twitter:)?title" content=")[^"]*/g, `$1${title}`)
    .replace(/(<meta (?:name|property)="(?:og:|twitter:)?description" content=")[^"]*/g, `$1${desc}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`);
}

// Builds src/static.tsx for Node and returns its renderPage.
async function staticRenderer(root: string): Promise<(path: string) => Promise<string>> {
  const dir = path.join(root, 'node_modules/.static');
  await build({
    root,
    logLevel: 'warn',
    build: { ssr: 'src/static.tsx', outDir: dir, emptyOutDir: true, copyPublicDir: false },
  });
  const file = fs.readdirSync(dir).find((f) => /^static\.m?js$/.test(f))!;
  return (await import(`${pathToFileURL(path.join(dir, file)).href}?t=${Date.now()}`)).renderPage;
}

// After the build, writes a copy of index.html for every route (skills.html,
// projects/cut-dry.html, ...) with its own title, description and canonical URL,
// link preview and content,
// so GitHub Pages serves each with a 200 and crawlers can read it without JavaScript. Also
// writes sitemap.xml.
export function seoPages(): Plugin {
  let root = '';
  let outDir = '';
  let ssr = false;
  return {
    name: 'seo-pages',
    apply: 'build',
    configResolved(config) {
      root = config.root;
      ssr = Boolean(config.build.ssr);
      outDir = path.resolve(config.root, config.build.outDir);
    },
    async closeBundle() {
      if (ssr) return; // the nested build below
      const html = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8');
      const renderPage = await staticRenderer(root);
      const pages = [...sections, ...projectPages(root), ...articlePages(root)];
      for (const page of pages) {
        const file = path.join(outDir, `${page.path.slice(1)}.html`);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        const preview = fs.existsSync(path.join(root, 'public/og', previewName(page.path)));
        fs.writeFileSync(file, fill(render(html, page, preview), await renderPage(page.path)));
      }
      fs.writeFileSync(path.join(outDir, 'index.html'), fill(structured(html), await renderPage('/')));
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
