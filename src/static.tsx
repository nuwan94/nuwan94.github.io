import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { Pages } from './App';
import { projects, projectSlug } from './data/projects';
import { preloadArticles } from './pages/loadArticles';

// Used by the build only (seo-pages.ts): a page as plain HTML, for crawlers and
// link readers that don't run JavaScript, and to show content before it loads.
// In the browser the app replaces it.
export async function renderPage(path: string) {
  await preloadArticles();
  // Sub-projects are browsed from the Work view.
  const sub = projects.some((p) => p.parent && path === `/projects/${projectSlug(p)}`);
  return renderToString(
    <div className="gta">
      <StaticRouter location={sub ? `${path}?type=work` : path}>
        <Pages />
      </StaticRouter>
    </div>,
  );
}
