// A still for each project video, src/assets/posters/<name>.webp for
// src/assets/<name>-video.mp4, shown until the video plays.
const stills = import.meta.glob<string>('../assets/posters/*.webp', { eager: true, import: 'default' });
const videos = import.meta.glob<string>('../assets/*-video.mp4', { eager: true, import: 'default' });

const byVideo = new Map(
  Object.entries(videos).map(([path, url]) => [
    url,
    stills[path.replace('../assets/', '../assets/posters/').replace('-video.mp4', '.webp')],
  ]),
);

export const posterFor = (video: string) => byVideo.get(video);
