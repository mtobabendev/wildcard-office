import { useEffect, useRef, useState } from 'react';
import { bindViewportPlayback } from './viewport-video-playback.js';

export default function ListingVideo({ item }) {
  const ref = useRef(null);
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const changed = event => { if (event.matches) setPaused(true); };
    motion.addEventListener?.('change', changed);
    return () => motion.removeEventListener?.('change', changed);
  }, []);
  useEffect(() => {
    if (!paused && ref.current) return bindViewportPlayback(ref.current, item.src, { releaseOffscreen: true });
  }, [paused, item.src]);
  const toggle = () => setPaused(value => !value);
  return <video ref={ref} poster={item.poster || undefined} muted loop playsInline controls={false} preload="none"
    role="button" tabIndex={0} aria-label={(paused ? 'Resume ' : 'Pause ') + (item.alt || 'listing video')}
    onClick={toggle} onKeyDown={event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggle(); }
    }} />;
}
