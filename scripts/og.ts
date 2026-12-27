// Makes the link preview image (1200x630) for each project and article:
//   npm run og            only the missing ones
//   npm run og -- --all   all of them
// Needs Chrome and ffmpeg on this machine; the results in public/og are
// committed, so the deploy doesn't need either.
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { createServer } from 'vite';
import { previewName } from '../seo-pages.ts';

const run = promisify(execFile);
const root = path.resolve(import.meta.dirname, '..');
const out = path.join(root, 'public/og');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'og-'));
const chrome =
  process.env.CHROME_PATH ??
  (process.platform === 'win32' ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : 'google-chrome');

const asset = (url: string) => pathToFileURL(path.join(root, url.split('?')[0])).href;
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

type Card = { page: string; kicker: string; title: string; image?: string };

const html = ({ kicker, title, image }: Card) => `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: SC; src: url('${asset('src/assets/fonts/saira-condensed-800.woff2')}'); }
@font-face { font-family: S; font-weight: 400 700; src: url('${asset('src/assets/fonts/saira.woff2')}'); }
* { box-sizing: border-box; margin: 0; }
body { width: 1200px; height: 630px; overflow: hidden; position: relative; background: #1b1430; color: #f3eefc; font-family: S; }
.slash { position: absolute; inset: 0; background: linear-gradient(160deg, #ff0a6c, #7b2ff7); clip-path: polygon(0 0, 46% 0, 14% 100%, 0 100%); }
.shot { position: absolute; right: 0; top: 0; width: 620px; height: 630px; object-fit: cover; clip-path: polygon(17% 0, 100% 0, 100% 100%, 0 100%); }
.panel { position: absolute; left: 56px; top: 56px; bottom: 56px; width: ${image ? 600 : 1088}px; padding: 44px 46px; display: flex; flex-direction: column; border-radius: 26px; background: rgba(24, 16, 46, 0.94); border: 1px solid rgba(255, 255, 255, 0.16); }
small { font: 600 24px S; letter-spacing: 0.12em; text-transform: uppercase; color: #3ce0e8; }
h1 { margin-top: 18px; font: 800 ${title.length > 60 ? 62 : title.length > 26 ? 76 : 96}px/1 SC; text-transform: uppercase; text-wrap: balance; }
footer { margin-top: auto; display: flex; align-items: center; gap: 18px; font: 600 26px S; }
footer img { width: 64px; height: 64px; border-radius: 50%; }
footer span { color: #ff3d8b; }
</style><div class="slash"></div>${image ? `<img class="shot" src="${asset(image)}">` : ''}
<div class="panel"><small>${esc(kicker)}</small><h1>${esc(title)}</h1>
<footer><img src="${asset('src/assets/gta/avatar-small.webp')}"><div>Nuwan Alawatta · nuwan<span>.dev</span></div></footer></div>`;

const vite = await createServer({ root, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { projects, projectSlug } = await vite.ssrLoadModule('/src/data/projects.ts');
const { articles } = await vite.ssrLoadModule('/src/data/articles.ts');
const { posterFor } = await vite.ssrLoadModule('/src/data/posters.ts');
await vite.close();

type P = { headline: string; tag: string; image?: string; video?: string };
type A = { slug: string; title: string };
const cards: Card[] = [
  ...projects.map((p: P) => ({
    page: `/projects/${projectSlug(p)}`,
    kicker: p.tag,
    title: p.headline,
    image: p.image ?? (p.video && posterFor(p.video)),
  })),
  ...articles.map((a: A) => ({ page: `/articles/${a.slug}`, kicker: 'Article', title: a.title })),
];

fs.mkdirSync(out, { recursive: true });
const all = process.argv.includes('--all');
const todo = cards.filter((c) => all || !fs.existsSync(path.join(out, previewName(c.page))));

async function make(card: Card, n: number) {
  const page = path.join(tmp, `${n}.html`);
  const png = path.join(tmp, `${n}.png`);
  fs.writeFileSync(page, html(card));
  await run(
    chrome,
    [
      '--headless=new',
      '--hide-scrollbars',
      '--allow-file-access-from-files',
      `--user-data-dir=${path.join(tmp, `profile-${n}`)}`,
      '--window-size=1200,630',
      `--screenshot=${png}`,
      pathToFileURL(page).href,
    ],
    { timeout: 30_000 },
  );
  await run('ffmpeg', ['-v', 'error', '-y', '-i', png, '-q:v', '4', path.join(out, previewName(card.page))]);
}

for (let i = 0; i < todo.length; i += 4) await Promise.all(todo.slice(i, i + 4).map((c, n) => make(c, i + n)));
fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
console.log(`${todo.length} preview image(s) made`);
