# Cyla & Karim — Birthday Surprise 🎂

A private, playful, interactive birthday website for **Cyla**, made by **Karim** — built around the real *Jun & Lemon* sticker collection.

---

## ✨ What's inside

| # | Screen | What happens |
|---|--------|--------------|
| 1 | **Opening** | Cute Jun kiss sticker in a dashed sticker-ring, big bouncing **“Psps ziin”** and the giant shiny button **“Teki dagi attaryel”** |
| 2 | **Birthday message** | The full message, hand-stamped on a paper card with washi tape, animated word-by-word, real stickers floating around |
| 3 | **Reveal** | **“Attan moja2a”** in a speech bubble → a beat of suspense → **“Yadraaaa”** slams in with a screen shake, flash & sparkles |
| 4 | **Sticker explosion** | The big one: a freshly-baked SVG cake with a candle, then **15 real stickers** fly in from every edge — bounce, rotate, grow, land in waves. Tap any sticker for a boop + sparkles |
| 5 | **Sticker collection** | **“Les stikers ak idsah tiii”** – 24 stickers in a soft grid, animated ones live (GIFs). Tap → big lightbox with **“Jrihma”**, swipe / arrows / keyboard to browse |
| 6 | **Finale** | **“Je t'aime al3mr”** with signature **“Ughaled thura ar les msgs”**, floating stickers and a little star shower |

Extras: cinematic radial **wipe transitions**, a full **sound kit** (pops, boings, wobbles, sparkle chords) generated live with Web Audio — zero audio files — with a **mute button** that remembers the choice. Everything is mobile-first, safe-area aware, and respects `prefers-reduced-motion`.

---

## 📁 Project structure

```
cyla-birthday/
├── index.html                  ← page structure (rarely needs editing)
├── assets/
│   ├── css/style.css           ← all the styling
│   ├── js/
│   │   ├── content.js          ← ★ EVERYTHING YOU CAN EDIT LIVES HERE
│   │   └── app.js              ← the experience engine
│   ├── stickers/               ← 24 real Jun & Lemon stickers
│   ├── fonts/                  ← bundled fonts (work offline)
│   └── favicon.png
└── README.md
```

The website is static and has no backend or third-party dependencies. You can open `index.html` directly, or use the included npm build scripts to create a Netlify-ready `dist/` folder.

---

## ✏️ How to edit

Open **`assets/js/content.js`** — every message and sticker is a single line.

```js
intro:    { text: "Psps ziin", cta: "Teki dagi attaryel", sticker: "assets/stickers/forehead-kiss.webp" }
birthday: { text: "Joyeux anniversaire …", floaters: [ …sticker paths… ] }
reveal:   { line1: "Attan moja2a", line2: "Yadraaaa" }
gallery:  { title: "Les stikers ak idsah tiii", openPhrase: "Jrihma" }
finale:   { message: "Je t'aime al3mr", signature: "Ughaled thura ar les msgs", stickers: [ … ] }
```

The texts are Karim's exact words — spelled and spaced exactly as written. **Do not translate or "fix" them.**

### ➕ Replace / add stickers (no design changes needed)

1. Drop your image into `assets/stickers/` (`.webp`, `.png` or animated `.gif`).
2. Add one line in the `stickers:` list at the bottom of `content.js`:

```js
{ src: "assets/stickers/my-new-sticker.gif", alt: "anything, for screen-readers only" }
```

3. To change a screen's floating / exploding stickers, edit that screen's `floaters` or `stickers` list. Any path can be swapped, added or removed.

That's it — the grid, the lightbox, the explosion and the wipes all adapt automatically. To use a completely different collection, just replace the 24 files and update the paths in `content.js`.

Keep sticker images around **240 px** wide and under ~200 KB each for a snappy phone experience.

---

## 🚀 Put it online (get the link to share)

Any static host works. To use the npm workflow:

```sh
npm install
npm run build
```

The build creates **`dist/`**, containing `index.html` and all required assets. To check it locally first, run `npm run preview` and open the local URL printed in your terminal (default: `http://localhost:4173`).

### Netlify Drop
1. Run `npm install` and `npm run build`.
2. Go to **https://app.netlify.com/drop**.
3. Drag the **`dist/`** folder onto the page.
4. Netlify publishes it and gives you a shareable `netlify.app` link.

For a Git-connected Netlify site, the included `netlify.toml` already sets the build command to `npm run build` and publish directory to `dist`.

### GitHub Pages
1. Create a repo, upload the contents of `cyla-birthday/` (keep `index.html` at the root).
2. **Settings → Pages → Deploy from branch → main → / (root)**.
3. The link appears as `https://<username>.github.io/<repo>/`.

> The site is fully static: no server, no login, nothing to configure.

---

## 📱 Tested on

- iPhone-sized viewports (390 × 844) with safe-area insets
- Small Android (360 × 740)
- Desktop (1440 × 900)
- Touch swipe in the lightbox, keyboard arrows / Esc on desktop

---

## 🎨 Design notes

- Palette: cream `#FFF7EE`, pastel pinks `#FFE3ED → #E9699B`, warm lemon `#FFE9A6 → #F3C34E`, plum ink `#5A3342`
- Type: **Baloo 2** (display), **Fredoka** (body), **Caveat** (the handwritten signature)
- Washi tape, paper grain, dashed sticker rings, springy “boop” micro-interactions
- All stickers are genuine **Jun & Lemon** art from the *Lily & Marigold* sticker sets by Jinzhan — the animated ones were converted to lightweight transparent GIFs so they run smoothly on phones.

---

Made with far too much cheese for one person's birthday. 🍋
