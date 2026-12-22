# Natours

**Live demo: <https://blackdawn39.github.io/natours/>**

Small-group outdoor tours website, built with HTML, Sass and vanilla JavaScript.

Original design by [Jonas Schmedtmann](https://github.com/jonasschmedtmann) ([Advanced CSS and Sass](https://github.com/jonasschmedtmann/advanced-css-course) course).
Rebuilt and extended by [Fırat Ayer](https://github.com/blackdawn39).

## Differences from the course version

The home page design comes from the course. The following are not in the course's [final version](https://github.com/jonasschmedtmann/advanced-css-course/tree/master/Natours/final-after-S06) and were added in this project:

- **Dark theme**: follows the system theme and remembers the visitor's choice in `localStorage`
- **Tour detail pages**: three pages, each with its own color theme, generated from a single JSON file (`tools/build-tours.mjs`)
- **Accessibility**: improved text contrast and heading order, focus indicators, cards that flip on keyboard focus, native `<dialog>`, `prefers-reduced-motion` support
- **Performance**: WebP images, lazy loading, a recompressed video that loads only when the visitor gets close to it and pauses off-screen
- **Form validation**: clear messages below each field instead of browser bubbles (demo: no data is sent)
- **Scroll reveal** animations (content stays visible without JavaScript)
- **Modern CSS**: CSS Grid instead of floats, fluid typography with `clamp()`, Sass `@use` / `@forward` instead of `@import`
- **Tooling**: Stylelint, Prettier and CI on every push

## Lighthouse results

Home page, compared with the course version:

| Home page                | Course, mobile | This project, mobile | Course, desktop | This project, desktop |
| ------------------------ | -------------: | -------------------: | --------------: | --------------------: |
| Performance              |             77 |               **98** |              97 |                **99** |
| Accessibility            |             85 |              **100** |              91 |               **100** |
| Best Practices           |            100 |                  100 |             100 |                   100 |
| SEO                      |             91 |              **100** |              91 |               **100** |
| Largest Contentful Paint |          6.5 s |            **2.3 s** |           1.2 s |             **0.8 s** |
| Initial transfer size    |        14.1 MB |          **0.72 MB** |         14.1 MB |           **0.84 MB** |

Tour pages (not part of the course), mobile / desktop:

| Tour page           | Performance | Accessibility | Best Practices |       SEO | Largest Contentful Paint | Initial transfer size |
| ------------------- | ----------: | ------------: | -------------: | --------: | -----------------------: | --------------------: |
| The Sea Explorer    |    99 / 100 |     100 / 100 |      100 / 100 | 100 / 100 |            2.1 s / 0.5 s |               0.31 MB |
| The Forest Hiker    |    98 / 100 |     100 / 100 |      100 / 100 | 100 / 100 |            2.3 s / 0.5 s |               0.44 MB |
| The Snow Adventurer |    99 / 100 |     100 / 100 |      100 / 100 | 100 / 100 |            2.0 s / 0.5 s |               0.35 MB |

How it was measured: 17–18 December 2026, Lighthouse 13.9.0, Chrome 159, default mobile and desktop settings, all on the same computer and local server (gzip on). Values are the median of 5 runs. The course version is the `final-after-S06` folder at commit `cf60eed`.

- Lighthouse skips content that is still hidden by the scroll animations. This project's accessibility scores therefore come from a separate single run with all content made visible, in both the light and dark themes.
- The video (about 2 MB) downloads on scroll, so it is not part of this project's initial transfer size.
- Lighthouse covers only the part of accessibility that can be tested automatically.

## Folder structure

```
index.html             Home page
tour-*.html            Tour detail pages (GENERATED, do not edit by hand)
data/tours.json        Tour content: itinerary, price, gallery...
tools/build-tours.mjs  Script that generates tour-*.html from tours.json
main.scss              Sass entry file (@use)
css/style.css          Compiled CSS: do not edit by hand, change scss/ instead
css/fonts/             Icon font (Linea Basic, woff)
js/script.js           Menu, popup, theme, scroll reveal, lazy video, form validation
scss/
  abstracts/           Variables and mixins (forwarded by _index.scss)
  base/                Theme variables (_root), reset, typography, animations, icons
  components/          Button, card, form, popup, story, theme button...
  layout/              Header, grid, footer, navigation
  pages/               Home page sections and tour page
img/                   WebP images, video (mp4 + webm) and poster
```

## Commands

```bash
npm install
npm run watch:css    # development: watch and compile on change
npm run build        # stylelint + compressed CSS + autoprefixer + tour pages
npm run build:tours  # regenerate the tour pages only
npm run lint:css     # stylelint only
npm run format       # format all files with Prettier
npm run format:check # check formatting (also runs in CI)
```

Theme colors are in `scss/base/_root.scss`. To add a new color, add it to both the
`light-theme` and `dark-theme` mixins.

## Adding a tour

1. Add a new entry to `data/tours.json` (`id` 4, 5...).
2. Add its colors and cover image to the `$tour-themes` map in `scss/abstracts/_variables.scss`.
3. Add its card to the "TOURS" section of `index.html` (the home page is not generated).
4. Run `npm run build`.

## License

The [ISC license](LICENSE) covers only the code written by Fırat Ayer. The following are excluded and belong to their owners:

- **Design, and the HTML / Sass that follow the course**: Jonas Schmedtmann
- **Images, logo and video** (`img/`): course material
- **Icon font**: [Linea](https://linea.io) by Dario Ferrando
