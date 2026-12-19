import test from "node:test";
import assert from "node:assert/strict";
import {
  clamp,
  parseDuration,
  scrollProgress,
  staggerDelays,
  staggerStyle,
} from "../src/util.js";

test("parseDuration understands ms, s and bare numbers", () => {
  assert.equal(parseDuration("300ms"), 300);
  assert.equal(parseDuration("0.3s"), 300);
  assert.equal(parseDuration("1.5S"), 1500);
  assert.equal(parseDuration(250), 250);
  assert.equal(parseDuration("0ms"), 0);
  assert.equal(parseDuration(".5s"), 500);
});

test("parseDuration refuses input that would silently become NaN", () => {
  assert.throws(() => parseDuration("fast"), /Cannot parse duration/);
  assert.throws(() => parseDuration(""), /empty string/);
  assert.throws(() => parseDuration("300px"), /Cannot parse duration/);
  assert.throws(() => parseDuration(-1), RangeError);
  assert.throws(() => parseDuration(null), TypeError);
});

test("staggerDelays spaces children by step and keeps order", () => {
  assert.deepEqual(staggerDelays(4, { step: 60 }), [0, 60, 120, 180]);
  assert.deepEqual(staggerDelays(3, { step: "0.1s", start: "50ms" }), [50, 150, 250]);
  assert.deepEqual(staggerDelays(0), []);
});

test("staggerDelays respects maxDelay without reordering", () => {
  const delays = staggerDelays(10, { step: 100, maxDelay: 300 });
  assert.deepEqual(delays, [0, 100, 200, 300, 300, 300, 300, 300, 300, 300]);
  assert.deepEqual([...delays].sort((a, b) => a - b), delays);
});

test("staggerDelays rejects nonsense counts", () => {
  assert.throws(() => staggerDelays(-1), RangeError);
  assert.throws(() => staggerDelays(1.5), RangeError);
});

test("staggerStyle returns CSS custom properties for one child", () => {
  assert.deepEqual(staggerStyle(0, { step: 80 }), { "--mk-i": "0", "--mk-delay": "0ms" });
  assert.deepEqual(staggerStyle(3, { step: 80 }), { "--mk-i": "3", "--mk-delay": "240ms" });
  assert.deepEqual(staggerStyle(9, { step: 80, maxDelay: 200 }), { "--mk-i": "9", "--mk-delay": "200ms" });
});

test("clamp and scrollProgress stay inside 0..1", () => {
  assert.equal(clamp(1.4), 1);
  assert.equal(clamp(-0.2), 0);
  assert.equal(clamp(0.5), 0.5);
  assert.equal(clamp(Number.NaN), 0);
  assert.equal(scrollProgress(0, 100), 0);
  assert.equal(scrollProgress(50, 100), 0.5);
  assert.equal(scrollProgress(500, 100), 1);
  assert.equal(scrollProgress(10, 0), 0);
});
