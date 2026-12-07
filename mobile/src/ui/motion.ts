import { Easing, FadeIn, FadeInDown, FadeOut, FadeOutUp, LinearTransition, SlideInDown, SlideOutDown, ZoomIn } from 'react-native-reanimated'

/**
 * Motion rules: calm and quick. No springs, no overshoot, no bounce.
 * Everything eases out (fast start, soft landing) and finishes in under ~400ms.
 */
export const ease = Easing.bezier(0.22, 1, 0.36, 1)
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1)

export const dur = { fast: 160, base: 240, slow: 340 }

/** Timing config for withTiming(). */
export const timing = (duration: number = dur.base) => ({ duration, easing: ease })

/* Layout animations (entering / exiting / layout props) */
export const motion = {
  /** Small things appearing in place: check marks, dots. */
  appear: () => FadeIn.duration(dur.fast).easing(ease),
  /** Content swapping in place (e.g. the QR code refresh). */
  crossIn: () => FadeIn.duration(dur.slow).easing(easeInOut),
  crossOut: () => FadeOut.duration(dur.slow).easing(easeInOut),
  /** A big success badge: grows from 85% without overshooting. */
  pop: () => ZoomIn.duration(dur.slow).easing(ease).withInitialValues({ transform: [{ scale: 0.85 }] }),
  /** Toasts at the top of the screen. */
  toastIn: () => FadeInDown.duration(dur.base).easing(ease),
  toastOut: () => FadeOutUp.duration(dur.fast).easing(ease),
  /** Bottom sheets and docked bars. */
  sheetIn: () => SlideInDown.duration(dur.slow).easing(ease),
  sheetOut: () => SlideOutDown.duration(dur.base).easing(ease),
  /** List rows being added. */
  rowIn: () => FadeInDown.duration(dur.base).easing(ease),
  rowMove: () => LinearTransition.duration(dur.base).easing(ease),
  /** Page sections on first load: short, light stagger. */
  reveal: (i: number) => FadeInDown.delay(30 + Math.min(i, 8) * 45).duration(380).easing(ease),
}
