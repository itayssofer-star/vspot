import { useState } from 'react';

/**
 * Full-bleed background photo from public/. If the file isn't there yet (e.g. before the owner drops
 * their own image into public/images/), it falls back to a dark pink-black gradient instead of a broken image.
 */
export function HeroImage({ src, className = '', position = 'center' }: { src: string; className?: string; position?: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <div
      aria-hidden
      className={`absolute inset-0 ${className}`}
      style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 30%, #3a0f2a 0%, #16161c 55%, #0b0b0f 100%)' }}
    >
      {!failed && (
        <img
          key={src}
          src={src}
          alt=""
          onError={() => setFailed(true)}
          className="size-full object-cover"
          style={{ objectPosition: position }}
        />
      )}
    </div>
  );
}
