/**
 * Colour tokens for the web member app. Same names as mobile/src/ui/theme.ts.
 * Values live in member.css (:root and .m-app); this file only builds references to them.
 * Data stores token names (GradName / HueName), never colours.
 */

export type GradName = 'action' | 'ember' | 'gold' | 'cool' | 'royal' | 'good' | 'teal' | 'magenta' | 'avatar' | 'spectrum'
export type HueName = 'orange' | 'pink' | 'rose' | 'cyan' | 'lilac' | 'violet' | 'blue' | 'amber' | 'emerald' | 'gold'

/** CSS background for a named gradient. */
export const grad = (g: GradName, deg = 135) => `linear-gradient(${deg}deg, var(--g-${g}))`
/** CSS colour for a named hue. */
export const hue = (h: HueName) => `var(--h-${h})`

/** Activity rings: [light end, dark end]. */
export const ring = {
  move: (): [string, string] => ['var(--ring-move-1)', 'var(--ring-move-2)'],
  time: (): [string, string] => ['var(--ring-time-1)', 'var(--ring-time-2)'],
  water: (): [string, string] => ['var(--ring-water-1)', 'var(--ring-water-2)'],
}

/** Resolve a CSS variable to its real value (for canvas drawing). */
export const cssVar = (el: Element, name: string) => getComputedStyle(el).getPropertyValue(name).trim()
