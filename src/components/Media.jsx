'use client';
import { useMediaUrl } from '@/lib/media';

// A picture or film that may be one of the shop's own files or an upload kept in the browser (see lib/media.js).
export function Pic({ src, alt = '', ...rest }) {
  const u = useMediaUrl(src);
  // eslint-disable-next-line @next/next/no-img-element
  return u ? <img src={u} alt={alt} {...rest} /> : <span aria-hidden="true" className={rest.className} style={rest.style} />;
}
export function Film({ src, poster, className, ...rest }) {
  const u = useMediaUrl(src), p = useMediaUrl(poster);
  if (!u) return p ? <img src={p} alt="" className={className} /> : null;
  return <video key={u} src={u} poster={p || undefined} autoPlay muted loop playsInline preload="auto" className={className} {...rest} />;
}
