# Academic website — Lokesh Kumar, PhD

Personal / academic site for [GitHub Pages](https://physicistlk.github.io/).

## Live site

https://physicistlk.github.io/

## Structure

| Path | What it is |
|------|------------|
| `/` (`index.html`) | **NBL landing page** — hero, research themes, selected publications, capabilities, join-the-lab |
| `/story.html` | **Fab story** — a scroll-driven 3D narrative set inside a semiconductor fabrication facility (built from `fab-src/`) |
| `/about.html` | Profile, expertise and education |
| `/research.html` | Research themes and group |
| `/publications.html` | Publications and patents, with filters and BibTeX/APA copy |
| `/join.html` | Openings and how to apply |
| `/contact.html` | Contact and links |
| `lab.html`, `channel.html` | Redirect stubs kept so old links keep working (to `/` and `/story.html`) |
| `css/nbl.css`, `js/nbl.js` | Shared styles and behaviour for the academic pages |
| `fab-src/` | Source of the fab story — Vite + Three.js. See [`fab-src/README.md`](fab-src/README.md) |
| `fab-assets/` | Built fab-story assets (packed bundle + stylesheet) |

The fab story is a **built artifact committed to the repository root**: the
Pages workflow publishes the repository as it stands. The academic pages are
plain HTML and can be edited directly.

To change the fab story, edit `fab-src/`, rebuild, and copy the output to the
repository root. The built page is published as `story.html`:

```bash
cd fab-src
npm ci
npm run build
cp dist/index.html ../story.html && cp -r dist/fab-assets/. ../fab-assets/ && cp dist/fab-favicon.svg ../
```

`npm run build` also runs `npm run verify`, which checks that the published
page has everything it needs.

## Site conventions

- Theme: follows the OS setting on first visit, then remembers the visitor's
  choice (`localStorage` key `nbl_theme`, `light` class on `<html>`).
- Images: keep portraits and photos under ~150 KB; use WebP for figures. Do not
  commit source PNGs to the published tree.
- Social card: `assets/og-card.jpg` (1200×630).
- Prefer the utility classes at the end of `css/nbl.css` over new inline styles.

## Working on the front page

```bash
cd fab-src
npm ci
npm run dev       # http://127.0.0.1:5173
```

All narrative copy — the title card, the seven theory beats, the process flow,
the film sections and the credits — lives in `fab-src/src/content.js`.

## The Channel — the front page

A scroll-driven 3D narrative set inside a semiconductor fabrication facility,
built with Vite and Three.js. It runs in four movements:

1. **Entry** — a thin-film transistor assembles itself from a wireframe
   draw-in: silicon substrate, back gate, gate dielectric, an organic
   semiconductor channel with source and drain, and an electrolyte gel where
   cations drift down toward the channel and are captured by receptor sites.
2. **The Channel** — the lithography chapter. Type cascades word by word in
   parallax over the device as it decomposes into a process-flow diagram:
   deposition, lithography, etch, encapsulation, integration, biosensing.
3. **The cinema** — a scroll-locked five-second descent, played as one
   continuous move with no chapter cards: a flash of light on the optical
   path, the mask aligning, the plasma, the silicon lattice — and then the
   landing, where the light falls on photoresist over an array of silicon
   atoms and the CMOS circuit comes out of it. The footage is rendered live,
   and a dot-and-line field samples its own contrast frame by frame.
4. **The way out** — the rest of the site, set large: About, Research,
   Publications, Contact and the CV.

The thread running through it is the route from a fab process to the
electrochemical transistors and biosensors that come out of it.

Every element on the page — geometry, materials, textures and simulation — is
generated in the browser. There is no third-party model or image asset.

## Attribution

The typefaces (Hanken Grotesk, Inter, JetBrains Mono) are used under the SIL
Open Font License and served from Google Fonts. Everything else is original —
see [`ATTRIBUTION.md`](ATTRIBUTION.md).
