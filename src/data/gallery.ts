// Extra screenshots for a project's page live in src/assets/gallery/ and are
// picked up by name: <project-slug>-1.webp, <project-slug>-2.webp, ... in order.
const files = import.meta.glob<string>('../assets/gallery/*.{webp,png,jpg,jpeg}', { eager: true, import: 'default' });

export const galleryFor = (slug: string): string[] =>
  Object.entries(files)
    .map(([path, url]) => ({ m: path.match(/\/([^/]+)-(\d+)\.[^.]+$/), url }))
    .filter((f) => f.m?.[1] === slug)
    .sort((a, b) => Number(a.m![2]) - Number(b.m![2]))
    .map((f) => f.url);
