<p align="center">
  <img src="public/pwa-192x192.png" width="76" height="76" alt="" />
</p>

<h1 align="center">Kitten Math</h1>

<p align="center">
  <strong>A free game for learning numbers 1 to 20.</strong><br />
  Children move counters first, then read pictures, then write sums.
</p>

<p align="center">
  <a href="https://katsugtgz.github.io/kitten-math-cpa/play/"><strong>Play now</strong></a>
  &nbsp;·&nbsp;
  <a href="https://katsugtgz.github.io/kitten-math-cpa/">Website</a>
  &nbsp;·&nbsp;
  <a href="#run-it-yourself">Run it yourself</a>
  &nbsp;·&nbsp;
  <a href="docs/architecture.md">Architecture</a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/hero-still.png" />
    <img src="docs/readme/hero.webp" width="100%" alt="Seven counters drop into a ten-frame, turn into a flash card, then split into a number bond: 5 + 2 = 7" />
  </picture>
</p>

<p align="center">
  <sub><a href="docs/readme/hero.mp4">Watch in 1080p</a></sub>
</p>

<p align="center">
  <a href="https://github.com/katsugtgz/kitten-math-cpa/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/katsugtgz/kitten-math-cpa/ci.yml?branch=main&style=flat-square&label=build" alt="Build status" /></a>
  <img src="https://img.shields.io/badge/works-offline-16222c?style=flat-square" alt="Works offline" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-c81734?style=flat-square" alt="MIT License" /></a>
</p>

## How it teaches

Singapore classrooms call this order Concrete, Pictorial, Abstract: hold a number, see it, then write it.

<table width="100%">
<tr>
<td width="50%" valign="top">
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/build-still.png" /><img src="docs/readme/build.webp" width="100%" alt="Filling a row of five red counters, then adding three black ones to make eight" /></picture>
<br /><strong>1. Build it</strong><br />
Put red and black counters in a frame of ten. A full row is always five.
</td>
<td width="50%" valign="top">
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/see-still.png" /><img src="docs/readme/see.webp" width="100%" alt="A flash card shows six counters and the child picks 6" /></picture>
<br /><strong>2. See it</strong><br />
Say how many are on the kitten's card without counting one by one.
</td>
</tr>
<tr>
<td width="50%" valign="top">
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/solve-still.png" /><img src="docs/readme/solve.webp" width="100%" alt="Finding the missing part of ten in a number bond" /></picture>
<br /><strong>3. Solve it</strong><br />
Find the missing part, then move on to sums like 8 + 5.
</td>
<td width="50%" valign="top">
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/landing-still.png" /><img src="docs/readme/landing.webp" width="100%" alt="The website shows the same number as counters, a card and a number bond" /></picture>
<br /><strong>Try it on the website</strong><br />
Change one number and watch all three views change with it.
</td>
</tr>
</table>

- **Four stages**, from 1 to 5 up to 1 to 20.
- **Gentle with mistakes.** The kitten asks for another try, and gives a hint after two misses in a row.
- **Free, with no account and no ads.**
- **Installs like an app** from the browser menu, and then works without internet.

Progress is not saved. The score starts again each time the page opens.

## Run it yourself

You need Node.js 20 or newer.

```bash
git clone https://github.com/katsugtgz/kitten-math-cpa.git
cd kitten-math-cpa
npm install
npm run dev
```

`npm test` runs the unit tests and `npm run e2e` runs the browser tests. The code layout is in [docs/architecture.md](docs/architecture.md).

[MIT License](LICENSE)
