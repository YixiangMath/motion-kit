/**
 * Pure helpers behind motion-kit. Kept DOM-free so they can be tested in Node
 * and reused on the server (for example to pre-compute inline delays).
 */

/**
 * Parse a CSS time value into milliseconds.
 * Accepts "300ms", "0.3s", "0.3S", "300" (treated as ms) and numbers.
 * Throws on anything else, because a silent NaN in an animation duration is
 * the kind of bug that ships.
 */
export function parseDuration(value) {
  if (typeof value === "number") {
    if (!Number.isFinite(value) || value < 0) {
      throw new RangeError(`Invalid duration: ${value}`);
    }
    return value;
  }
  if (typeof value !== "string") {
    throw new TypeError(`Duration must be a string or number, got ${typeof value}`);
  }
  const trimmed = value.trim();
  if (trimmed === "") throw new RangeError("Duration is an empty string");

  const match = trimmed.match(/^(\d*\.?\d+)(ms|s)?$/i);
  if (!match) {
    throw new RangeError(`Cannot parse duration "${value}" - use seconds or milliseconds, e.g. 300ms or 0.3s`);
  }
  const amount = Number(match[1]);
  const unit = (match[2] || "ms").toLowerCase();
  const ms = unit === "s" ? amount * 1000 : amount;
  if (!Number.isFinite(ms) || ms < 0) {
    throw new RangeError(`Invalid duration: ${value}`);
  }
  return ms;
}

/**
 * Delays in milliseconds for `count` children, spaced `step` apart, starting
 * at `start`. The last child's delay is capped at `maxDelay` so a long list
 * does not feel broken, while keeping the order intact.
 */
export function staggerDelays(count, { step = 60, start = 0, maxDelay = Infinity } = {}) {
  if (!Number.isInteger(count) || count < 0) {
    throw new RangeError(`count must be a non-negative integer, got ${count}`);
  }
  const stepMs = parseDuration(step);
  const startMs = parseDuration(start);
  const cap = maxDelay === Infinity ? Infinity : parseDuration(maxDelay);

  const delays = [];
  for (let i = 0; i < count; i++) {
    delays.push(Math.min(startMs + i * stepMs, cap));
  }
  return delays;
}

/** Clamp a number into [min, max]; used for progress-based values. */
export function clamp(value, min = 0, max = 1) {
  if (Number.isNaN(value)) return min;
  return Math.min(Math.max(value, min), max);
}

/**
 * Map a scroll position to progress in [0, 1] across an element's travel.
 * `scrolled` is how many pixels of the element have passed the viewport top,
 * `travel` is the total distance it will travel. Useful for scroll-linked
 * effects without a layout read on every frame.
 */
export function scrollProgress(scrolled, travel) {
  if (!Number.isFinite(travel) || travel <= 0) return 0;
  return clamp(scrolled / travel, 0, 1);
}

/**
 * The CSS custom properties for one element in a stagger, as a plain object so
 * callers can spread them onto a style or an inline string.
 */
export function staggerStyle(index, { step = 60, start = 0, maxDelay = Infinity } = {}) {
  if (!Number.isInteger(index) || index < 0) {
    throw new RangeError(`index must be a non-negative integer, got ${index}`);
  }
  const [delay] = staggerDelays(index + 1, { step, start, maxDelay }).slice(-1);
  return { "--mk-i": String(index), "--mk-delay": `${delay}ms` };
}
