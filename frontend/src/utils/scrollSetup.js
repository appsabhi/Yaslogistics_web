import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Uses native browser scrolling for zero-lag, zero-stuck performance across
 * sticky WebGL sections, trackpads, mouse wheels, and mobile touch.
 */
export function initSmoothScroll() {
  return () => {};
}

export function resetScrollPosition() {
  if (typeof window === 'undefined') return;
  window.scrollTo(0, 0);
}

export { gsap, ScrollTrigger };
