# Day-one issues

Paste-ready, sized for a first-time contributor.

## 1. [good first issue] Add a `.mk-slide-left` / `.mk-slide-right` pair
Two more entrance primitives, following the `.mk-fade-up` pattern. Add the keyframes, list them in the README table, and check they respect `--mk-dist`.

## 2. [good first issue] Demo page: a reduced-motion toggle
A button that forces the reduced-motion CSS branch so people can see the difference without changing OS settings. Pure demo work, no library change.

## 3. [enhancement] Respect `prefers-reduced-transparency` for `.mk-blur-in`
The blur primitive should degrade to a fade when the user asks for less transparency. Needs a media query and a test of the CSS text.

## 4. [enhancement] `dist/motion.min.css`
Generate a minified CSS file in CI for people who cannot use a package manager (WordPress, plain HTML sites). Must not become the source of truth.

## 5. [docs] Show the stagger cap in a real list
The `maxDelay` knob is the least obvious part of the API. A short example with a 20-item list and a 280 ms cap would explain it better than any prose.

## 6. [question] Is `whenAnimated()` reliable enough to document?
It resolves on `animationend` or a timeout. For chained exits that is convenient; for anything load-bearing it is a smell. Either document it with a warning or remove it before v1.
