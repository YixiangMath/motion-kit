/**
 * motion-kit helper. Two jobs only:
 *   1. reveal(selector) - add .is-visible when an element scrolls into view.
 *   2. stagger(nodes)   - set --mk-i on each child so the CSS does the rest.
 *
 * Everything visual lives in motion.css, so nothing here runs on a frame loop
 * and nothing waits for hydration.
 */
import { clamp, parseDuration, staggerDelays, staggerStyle, scrollProgress } from "./util.js";

const observers = new WeakMap();

/** True when the user has asked their OS to reduce motion. */
export function prefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Reveal elements when they enter the viewport. Safe to call repeatedly and
 * safe to call on the server (it is a no-op without a DOM).
 *
 * @param {string|Element|NodeList|Element[]} target
 * @param {{ threshold?: number, rootMargin?: string, once?: boolean }} [options]
 * @returns {() => void} disconnect function
 */
export function reveal(target, { threshold = 0.15, rootMargin = "0px 0px -10% 0px", once = true } = {}) {
  if (typeof document === "undefined") return () => {};

  const nodes = normalise(target);
  if (nodes.length === 0) return () => {};

  // Reduced motion: show the end state, skip the observer entirely.
  if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
    for (const node of nodes) node.classList.add("is-visible");
    return () => {};
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          if (once) observer.unobserve(entry.target);
        } else if (!once) {
          entry.target.classList.remove("is-visible");
        }
      }
    },
    { threshold, rootMargin },
  );

  for (const node of nodes) {
    node.classList.add("mk-reveal");
    observer.observe(node);
  }
  observers.set(observer, nodes);

  return () => observer.disconnect();
}

/**
 * Set the stagger index on each child so CSS can derive the delay.
 *
 * @param {Element|NodeList|Element[]|string} target parent element or selector
 * @param {{ step?: string|number, start?: string|number, maxDelay?: string|number }} [options]
 * @returns {number} how many children were stamped
 */
export function stagger(target, { step = 60, start = 0, maxDelay = Infinity } = {}) {
  if (typeof document === "undefined") return 0;
  const parent = typeof target === "string" ? document.querySelector(target) : target;
  if (!parent) return 0;

  const children = Array.from(parent.children ?? []);
  if (children.length === 0) return 0;

  const delays = staggerDelays(children.length, { step, start, maxDelay });
  children.forEach((child, index) => {
    child.style.setProperty("--mk-i", String(index));
    child.style.setProperty("--mk-delay", `${delays[index]}ms`);
  });
  return children.length;
}

/**
 * Read the animation budget from an element, so callers can pace a JS-driven
 * sequence (for example chaining exits) against the same numbers as the CSS.
 */
export function timingOf(element) {
  if (!element || typeof getComputedStyle === "undefined") {
    return { duration: 420, delay: 0 };
  }
  const styles = getComputedStyle(element);
  const safe = (value, fallback) => {
    try {
      return parseDuration(value);
    } catch {
      return fallback;
    }
  };
  return {
    duration: safe(styles.animationDuration, 420),
    delay: safe(styles.animationDelay, 0),
  };
}

/**
 * Resolve when an element's current animation finishes. Animations are not a
 * promise, so this wraps the event and falls back to a timeout for the case
 * where the animation already ended (or was never started).
 */
export function whenAnimated(element, { timeout = 2000 } = {}) {
  if (!element) return Promise.resolve();
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      element.removeEventListener("animationend", finish);
      element.removeEventListener("animationcancel", finish);
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(finish, timeout);
    element.addEventListener("animationend", finish, { once: true });
    element.addEventListener("animationcancel", finish, { once: true });
  });
}

/** Scroll progress of an element's travel through the viewport, 0 to 1. */
export function progressOf(element) {
  if (!element || typeof window === "undefined") return 0;
  const rect = element.getBoundingClientRect();
  const travel = window.innerHeight + rect.height;
  return scrollProgress(window.innerHeight - rect.top, travel);
}

function normalise(target) {
  if (!target) return [];
  if (typeof target === "string") return Array.from(document.querySelectorAll(target));
  if (target instanceof Element) return [target];
  if (typeof target.length === "number") return Array.from(target);
  return [];
}

export { clamp, parseDuration, scrollProgress, staggerDelays, staggerStyle };
