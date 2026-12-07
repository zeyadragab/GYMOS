/**
 * "After hours" gym ground: a dark graphite room lit by one warm spotlight from above,
 * a faint cool rim light at the bottom, and film grain. No shapes competing with the content.
 * Light theme swaps to a warm daylight version. The glow breathes very slowly.
 */
export function Wallpaper() {
  return (
    <div className="m-wall" aria-hidden="true">
      <svg viewBox="0 0 400 860" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="spot" cx="0.72" cy="0.02" r="0.75">
            <stop offset="0" stopColor="var(--w-spot)" stopOpacity="0.9" />
            <stop offset="0.45" stopColor="var(--w-spot-2)" stopOpacity="0.35" />
            <stop offset="1" stopColor="var(--w-spot-2)" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="rim" cx="0.1" cy="1" r="0.7">
            <stop offset="0" stopColor="var(--w-rim)" stopOpacity="0.55" />
            <stop offset="1" stopColor="var(--w-rim)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="beam" x1="0.75" y1="0" x2="0.35" y2="1">
            <stop offset="0" stopColor="var(--w-beam)" stopOpacity="0.16" />
            <stop offset="1" stopColor="var(--w-beam)" stopOpacity="0" />
          </linearGradient>
          <filter id="grain" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
            <feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.6 0" />
          </filter>
        </defs>
        <rect width="400" height="860" fill="var(--w-base)" />
        <g className="breathe">
          <rect width="400" height="860" fill="url(#spot)" />
        </g>
        <path d="M250 -20 L420 -20 L300 620 L90 620 Z" fill="url(#beam)" />
        <rect width="400" height="860" fill="url(#rim)" />
        <rect width="400" height="860" filter="url(#grain)" opacity="var(--w-grain)" />
      </svg>
    </div>
  )
}
