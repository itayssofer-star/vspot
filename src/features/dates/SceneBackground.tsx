import type { VideoSceneId } from '../../types';

/** The 9 date backgrounds, in picker (3×3) order. */
export const SCENES: VideoSceneId[] = ['cafe', 'beach', 'horses', 'sunset', 'forest', 'city', 'lounge', 'night', 'travel'];

export const SCENE_EMOJI: Record<VideoSceneId, string> = {
  cafe: '☕', beach: '🏖️', horses: '🐎', sunset: '🌅', forest: '🌲', city: '🏙️', lounge: '🍸', night: '🌌', travel: '✈️',
};

/** Key light color of each scene (used for subtle accents). */
export const SCENE_ACCENT: Record<VideoSceneId, string> = {
  cafe: 'rgba(251, 191, 36, 0.32)',
  beach: 'rgba(253, 186, 116, 0.36)',
  horses: 'rgba(250, 204, 21, 0.26)',
  sunset: 'rgba(251, 146, 60, 0.36)',
  forest: 'rgba(132, 204, 22, 0.24)',
  city: 'rgba(253, 186, 116, 0.3)',
  lounge: 'rgba(250, 204, 21, 0.3)',
  night: 'rgb(var(--c-pink)/0.3)',
  travel: 'rgba(186, 230, 253, 0.3)',
};

/** Camera angle: each participant sees a different photo of the same kind of venue. */
export type SceneVariant = 'wide' | 'close';

/**
 * Local photos (public/scenes, from Unsplash — free to use under the Unsplash License).
 * The live date uses "wide"; the first three scenes also have a second angle ("close").
 */
const PHOTOS: Record<VideoSceneId, Record<SceneVariant, string>> = {
  cafe: { wide: '/scenes/cafe-a.jpg', close: '/scenes/cafe-b.jpg' },
  beach: { wide: '/scenes/beach-a.jpg', close: '/scenes/beach-b.jpg' },
  horses: { wide: '/scenes/horses-a.jpg', close: '/scenes/horses-b.jpg' },
  sunset: { wide: '/scenes/sunset.jpg', close: '/scenes/sunset.jpg' },
  forest: { wide: '/scenes/forest.jpg', close: '/scenes/forest.jpg' },
  city: { wide: '/scenes/city.jpg', close: '/scenes/city.jpg' },
  lounge: { wide: '/scenes/lounge.jpg', close: '/scenes/lounge.jpg' },
  night: { wide: '/scenes/night.jpg', close: '/scenes/night.jpg' },
  travel: { wide: '/scenes/travel.jpg', close: '/scenes/travel.jpg' },
};

/** Shown underneath the photo, and alone if the image can't load. */
const FALLBACK: Record<VideoSceneId, string> = {
  cafe: 'radial-gradient(ellipse at 70% 15%, #a1622a 0%, transparent 55%), linear-gradient(180deg, #3a2012, #140a05)',
  beach: 'radial-gradient(circle at 50% 58%, #fde68a 0%, #fb923c 18%, transparent 45%), linear-gradient(180deg, #4c1d95, #db2777 45%, #1e3a8a 70%, #78350f)',
  horses: 'radial-gradient(circle at 70% 60%, #fde68a 0%, transparent 35%), linear-gradient(180deg, #312e81, #f97316 55%, #14532d 75%, #052e16)',
  sunset: 'radial-gradient(circle at 50% 45%, #fde68a 0%, #f97316 15%, transparent 45%), linear-gradient(180deg, #7c2d12, #ea580c 40%, #1e1b4b 75%, var(--color-ink-950))',
  forest: 'radial-gradient(ellipse at 60% 20%, #d9f99d 0%, transparent 40%), linear-gradient(180deg, #365314, #14532d 50%, #052e16)',
  city: 'radial-gradient(circle at 55% 40%, #fde68a 0%, transparent 35%), linear-gradient(180deg, #fdba74, #7c2d12 45%, #1c1917 80%)',
  lounge: 'radial-gradient(ellipse at 50% 20%, #fbbf24 0%, transparent 45%), linear-gradient(180deg, #292524, #1c1917 60%, #0c0a09)',
  night: 'radial-gradient(ellipse at 50% 90%, #f97316 0%, transparent 35%), linear-gradient(180deg, #1e1b4b, #581c87 55%, var(--color-ink-950))',
  travel: 'radial-gradient(circle at 75% 40%, #fff7ed 0%, transparent 35%), linear-gradient(180deg, #93c5fd, #c4b5fd 50%, #1e3a8a)',
};

const GRAIN = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>",
)}")`;

interface Props {
  scene: VideoSceneId;
  variant?: SceneVariant;
  /** Depth-of-field blur in px. */
  blur?: number;
  /** Darken for text readability (0–1). */
  dim?: number;
  /** Slow cinematic push-in. */
  animated?: boolean;
}

/** Photographic "virtual background" with fallback gradient, ambient darkening, vignette and grain. */
export function SceneBackground({ scene, variant = 'wide', blur = 0, dim = 0.35, animated = false }: Props) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-ink-950" aria-hidden>
      <div key={`${scene}-${variant}`} className="absolute inset-0 animate-fade-in">
        <div
          className={`absolute -inset-[4%] bg-cover bg-center ${animated ? 'animate-kenburns' : ''}`}
          style={{
            backgroundImage: `url(${PHOTOS[scene][variant]}), ${FALLBACK[scene]}`,
            filter: `${blur ? `blur(${blur}px) ` : ''}saturate(1.1) contrast(1.05)`,
          }}
        />
      </div>
      {/* Ambient darkening (stronger at the bottom, where captions and controls sit) */}
      <div
        className="absolute inset-0"
        style={{ background: `linear-gradient(180deg, rgb(var(--c-base) / ${dim * 0.6}) 0%, rgb(var(--c-base) / ${dim}) 55%, rgb(var(--c-base) / ${Math.min(1, dim + 0.25)}) 100%)` }}
      />
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 85% 75% at 50% 45%, transparent 50%, rgba(0,0,0,0.55))' }} />
      <div className="absolute inset-0 opacity-[0.12] mix-blend-overlay" style={{ backgroundImage: GRAIN }} />
    </div>
  );
}
