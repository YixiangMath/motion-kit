# Contributing to motion-kit

Small library, small PRs. Here is what makes one easy to accept.

## Run it

```bash
git clone https://github.com/vinay-tr/motion-kit.git
cd motion-kit
npm test
```

No dependencies, so there is no install step. Open `demo.html` through any static server to see the primitives.

## Before you open a PR

```bash
npm test
```

CI also enforces a size budget on `src/motion.css` (12 kB). The point of this library is that it stays small.

## What gets merged

- A new primitive only when it cannot be expressed with the existing five plus custom properties.
- Tests for any change to `src/util.js` — that file must stay DOM-free.
- A note in the PR description saying which browsers you checked.

## What gets closed

- Adding a dependency, a build step, or a bundler.
- Animation that ignores `prefers-reduced-motion`.
- Primitives that animate layout properties (`width`, `height`, `top`, `left`). They cause reflow and jank.
