import { useEffect, useMemo } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { marked } from 'marked';
import { ScreenHead } from '@/components/gta/ui';
import { articles, type Article } from '@/data/articles';
import { track } from '@/lib/track';

const when = (d: string) =>
  new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const minutes = (body: string) => Math.max(1, Math.round(body.split(/\s+/).length / 200));
const meta = (a: Article) => `${when(a.date)} · ${minutes(a.body)} min read`;
const pad = (n: number) => String(n).padStart(2, '0');

// The list at /articles, or one article at /articles/:slug.
export function Articles() {
  const { slug } = useParams();
  const article = articles.find((a) => a.slug === slug);

  useEffect(() => {
    document.title = `${article ? article.title : 'Articles'} — Nuwan Alawatta`;
    if (article) track('article-open', { slug: article.slug });
  }, [article]);

  if (article) return <Reader key={article.slug} article={article} />;
  if (slug) return <Navigate to="/articles" replace />;

  return (
    <>
      <ScreenHead
        kicker="Writing"
        title="Articles"
        meta={`${articles.length} ${articles.length === 1 ? 'article' : 'articles'}`}
      />
      <div className="body">
        <div className="saves">
          {articles.map((a, i) => (
            <article key={a.slug} className="save sub">
              <Link className="cover" to={`/articles/${a.slug}`} aria-label={`Read ${a.title}`} />
              <div className="meta">
                <span className="tag">
                  <b>{pad(i + 1)}</b> {meta(a)}
                </span>
                <h3>{a.title}</h3>
                <p>{a.description}</p>
                <div className="go">
                  <Link to={`/articles/${a.slug}`}>Read article →</Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}

// One article, read top to bottom under the same header as a case study.
function Reader({ article }: { article: Article }) {
  // The Markdown is my own, bundled at build time, so it is safe to inject.
  const html = useMemo(() => marked.parse(article.body, { async: false }) as string, [article]);

  return (
    <>
      <ScreenHead
        kicker={
          <Link className="back" to="/articles">
            ← All articles
          </Link>
        }
        title={article.title}
        meta={meta(article)}
      />
      <div className="body">
        <article className="slant pp-panel art-panel">
          <div className="in">
            <div className="art-body" dangerouslySetInnerHTML={{ __html: html }} />
          </div>
        </article>
      </div>
    </>
  );
}
