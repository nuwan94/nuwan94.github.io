// Illustrations live in src/assets/gta/. Every file there is picked up by name
// (extension ignored), so a newly generated image shows up on the site as soon
// as it's dropped in, e.g. scene-education.jpg -> art('scene-education').
const files = import.meta.glob<string>('../assets/gta/*.{webp,png,jpg,jpeg,avif}', {
  eager: true,
  import: 'default',
});

const byName = new Map(
  Object.entries(files).map(([path, url]) => [path.split('/').pop()!.replace(/\.[^.]+$/, ''), url]),
);

export const art = (name: string): string | undefined => byName.get(name);
