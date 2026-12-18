// Articles are Markdown files in src/content/articles: a small frontmatter block
// (title, description, pubDate) followed by the body. The file name is the slug.
export type Article = { slug: string; title: string; description: string; date: string; body: string };

const files = import.meta.glob<string>('../content/articles/*.md', { query: '?raw', import: 'default', eager: true });

export const articles: Article[] = Object.entries(files)
  .map(([path, raw]) => {
    const [, head = '', body = raw] = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/) ?? [];
    const field = (k: string) =>
      head.match(new RegExp(`^${k}:\\s*(.*)$`, 'm'))?.[1].trim().replace(/^(['"])(.*)\1$/, '$2') ?? '';
    return {
      slug: path.split('/').pop()!.replace(/\.md$/, ''),
      title: field('title'),
      description: field('description'),
      date: field('pubDate'),
      body,
    };
  })
  .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
