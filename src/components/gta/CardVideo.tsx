import { useEffect, useRef } from 'react';
import { posterFor } from '@/data/posters';
import { a11y } from '@/lib/a11y';

// A project card's video: a still until the card is on screen, then it plays,
// and it pauses again once scrolled away. Nothing is downloaded before that.
// Visitors who reduce motion or save data keep the still.
export function CardVideo({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !saveData && !a11y.state.reduceMotion) {
          video.play().catch(() => {
            // blocked or scrolled away before it loaded: the still stays
          });
        } else video.pause();
      },
      { threshold: 0.5 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  return <video ref={ref} src={src} poster={posterFor(src)} muted loop playsInline preload="none" />;
}
