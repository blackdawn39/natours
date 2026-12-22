// Generates the tour detail pages from data/tours.json: tour-<slug>.html
// Usage: npm run build:tours
// Note: the navigation and footer match index.html; if you change one, update the other.

import { readFileSync, writeFileSync } from "node:fs";

const tours = JSON.parse(readFileSync(new URL("../data/tours.json", import.meta.url), "utf8"));

const esc = (str) =>
    String(str).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// Canonical and social sharing links must be absolute
const SITE_URL = "https://blackdawn39.github.io/natours/";

const pageUrl = (tour) => `tour-${tour.slug}.html`;

const themeScript = `
        <script>
            (function () {
                var root = document.documentElement;
                var saved = null;
                try {
                    saved = localStorage.getItem("theme");
                } catch (e) {}
                // Other sites on the same origin may store something else under this key
                if (saved !== "light" && saved !== "dark") saved = null;
                var dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
                root.dataset.theme = saved || (dark ? "dark" : "light");
                root.classList.add("js");
            })();
        </script>`;

const navigation = `
        <div class="navigation">
            <input type="checkbox" class="navigation__checkbox" id="navi-toggle" aria-label="Toggle navigation menu" />
            <label for="navi-toggle" class="navigation__button">
                <span class="navigation__icon">&nbsp;</span>
            </label>
            <div class="navigation__background">&nbsp;</div>
            <nav class="navigation__nav" aria-label="Main navigation">
                <ul class="navigation__list">
                    <li class="navigation__item"><a href="index.html#section-about" class="navigation__link"><span>01</span>About Natours</a></li>
                    <li class="navigation__item"><a href="index.html#section-features" class="navigation__link"><span>02</span>Your benefits</a></li>
                    <li class="navigation__item"><a href="index.html#section-tours" class="navigation__link"><span>03</span>Popular tours</a></li>
                    <li class="navigation__item"><a href="index.html#section-stories" class="navigation__link"><span>04</span>Stories</a></li>
                    <li class="navigation__item"><a href="index.html#section-book" class="navigation__link"><span>05</span>Book now</a></li>
                </ul>
            </nav>
        </div>

        <button type="button" class="theme-toggle" aria-label="Switch to dark theme">
            <svg class="theme-toggle__moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
            <svg class="theme-toggle__sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="5" />
                <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
            </svg>
        </button>`;

const footer = `
        <footer class="footer">
            <div class="footer__logo-box">
                <picture>
                    <source srcset="img/logo-green-small-1x.png 1x, img/logo-green-small-2x.png 2x" media="(max-width: 37.5em)" />
                    <img srcset="img/logo-green-1x.png 1x, img/logo-green-2x.png 2x" src="img/logo-green-2x.png" width="150" height="119" loading="lazy" alt="Natours logo" class="footer__logo" />
                </picture>
            </div>
            <div class="row grid grid--2-cols">
                <nav class="footer__navigation" aria-label="Footer navigation">
                    <ul class="footer__list">
                        <li class="footer__item"><a href="index.html#section-about" class="footer__link">Company</a></li>
                        <li class="footer__item"><a href="index.html#section-book" class="footer__link">Contact us</a></li>
                        <li class="footer__item"><a href="index.html#section-about" class="footer__link">Careers</a></li>
                        <li class="footer__item"><a href="index.html#section-tours" class="footer__link">All tours</a></li>
                    </ul>
                </nav>
                <p class="footer__copyright">
                    Original design by
                    <a href="https://github.com/jonasschmedtmann" class="footer__link">Jonas Schmedtmann</a> for the
                    <a href="https://github.com/jonasschmedtmann/advanced-css-course" class="footer__link">Advanced CSS and Sass</a> course.
                    Rebuilt and extended by
                    <a href="https://github.com/blackdawn39" class="footer__link">Fırat Ayer</a>.
                    Natours is a demo project, not a real travel company.
                </p>
            </div>
        </footer>`;

const fact = (label, value) => `
                            <div class="facts__item">
                                <dt class="facts__label">${esc(label)}</dt>
                                <dd class="facts__value">${esc(value)}</dd>
                            </div>`;

// data-reveal sits on a wrapper: on the link itself it would override the hover transform
const relatedCard = (tour, i) => `
                    <div data-reveal style="--reveal-delay: ${i * 0.15}s">
                    <a href="${pageUrl(tour)}" class="tour-link tour-link--${tour.id}">
                        <img src="${esc(tour.hero.src)}" alt="" class="tour-link__img" width="1000" height="667" loading="lazy" />
                        <div class="tour-link__body">
                            <h3 class="tour-link__name">${esc(tour.name)}</h3>
                            <p class="tour-link__meta">${esc(tour.duration)} &middot; ${esc(tour.difficulty)} &middot; from $${tour.price}</p>
                        </div>
                    </a>
                    </div>`;

function renderTour(tour) {
    const others = tours.filter((t) => t.id !== tour.id);

    return `<!doctype html>
<html lang="en">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="description" content="${esc(tour.lead)}" />
        <meta name="color-scheme" content="light dark" />
        <!-- Generated by tools/build-tours.mjs. Edit data/tours.json instead of this file. -->
${themeScript}

        <link rel="canonical" href="${SITE_URL}${pageUrl(tour)}" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Natours" />
        <meta property="og:title" content="${esc(tour.name)} | Natours" />
        <meta property="og:description" content="${esc(tour.lead)}" />
        <meta property="og:url" content="${SITE_URL}${pageUrl(tour)}" />
        <meta property="og:image" content="${SITE_URL}${esc(tour.hero.src)}" />
        <meta name="twitter:card" content="summary_large_image" />

        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link href="https://fonts.googleapis.com/css2?family=Lato:wght@100;300;400;700&display=swap" rel="stylesheet" />
        <link rel="preload" href="${esc(tour.hero.src)}" as="image" />

        <link rel="stylesheet" href="css/style.css" />
        <link rel="icon" type="image/png" href="img/favicon.png" />

        <!-- If the script cannot load, drop the "js" class so the reveal content is not left hidden -->
        <script src="js/script.js" defer onerror="document.documentElement.classList.remove('js')"></script>

        <title>${esc(tour.name)} | Natours</title>
    </head>
    <body class="tour-page tour-page--${tour.id}">
${navigation}

        <header class="tour-header tour-header--${tour.id}">
            <a href="index.html" class="tour-header__logo-box" aria-label="Natours home">
                <img src="img/logo-white.png" alt="Natours logo" class="tour-header__logo" width="195" height="100" />
            </a>
            <div class="tour-header__content">
                <a href="index.html#section-tours" class="tour-header__back">&larr; All tours</a>
                <p class="tour-header__eyebrow">${esc(tour.duration)} &middot; ${esc(tour.difficulty)}</p>
                <h1 class="tour-header__title">${esc(tour.name)}</h1>
                <p class="tour-header__lead">${esc(tour.lead)}</p>
            </div>
        </header>

        <main>
            <!-- OVERVIEW -->
            <section class="tour-section tour-section--alt tour-section--first">
                <div class="row grid grid--2-cols">
                    <div data-reveal>
                        <h2 class="heading-tertiary u-margin-bottom-small">Quick facts</h2>
                        <dl class="facts">${fact("Duration", tour.duration)}${fact("Difficulty", tour.difficulty)}${fact("Group size", tour.groupSize)}${fact("Guides", tour.guides)}${fact("Accommodation", tour.stay)}${fact("Season", tour.season)}
                        </dl>
                    </div>
                    <div data-reveal style="--reveal-delay: 0.15s">
                        <h2 class="heading-tertiary u-margin-bottom-small">About this tour</h2>
${tour.about.map((p) => `                        <p class="paragraph">${esc(p)}</p>`).join("\n")}
                    </div>
                </div>
            </section>

            <!-- ITINERARY -->
            <section class="tour-section">
                <div class="u-center-text u-margin-bottom-big" data-reveal>
                    <h2 class="heading-secondary">Day by day</h2>
                </div>
                <div class="row">
                    <ol class="itinerary">
${tour.itinerary
    .map(
        (d) => `                        <li class="itinerary__day" data-reveal>
                            <span class="itinerary__marker">${esc(d.day)}</span>
                            <h3 class="itinerary__title">${esc(d.title)}</h3>
                            <p class="itinerary__text">${esc(d.text)}</p>
                        </li>`,
    )
    .join("\n")}
                    </ol>
                </div>
            </section>

            <!-- GALLERY -->
            <section class="tour-section tour-section--alt">
                <div class="row">
                    <div class="gallery" data-reveal>
${tour.gallery
    .map(
        (img, i) => `                        <figure class="gallery__item gallery__item--${i + 1}">
                            <img src="${esc(img.src)}" alt="${esc(img.alt)}" class="gallery__img" width="${img.w}" height="${img.h}" loading="lazy" />
                        </figure>`,
    )
    .join("\n")}
                    </div>
                </div>
            </section>

            <!-- INCLUDED / BRING -->
            <section class="tour-section">
                <div class="row grid grid--2-cols">
                    <div data-reveal>
                        <h2 class="heading-tertiary u-margin-bottom-small">What's included</h2>
                        <ul class="checklist">
${tour.included.map((item) => `                            <li>${esc(item)}</li>`).join("\n")}
                        </ul>
                    </div>
                    <div data-reveal style="--reveal-delay: 0.15s">
                        <h2 class="heading-tertiary u-margin-bottom-small">What to bring</h2>
                        <ul class="checklist checklist--muted">
${tour.bring.map((item) => `                            <li>${esc(item)}</li>`).join("\n")}
                        </ul>
                    </div>
                </div>
            </section>

            <!-- CTA -->
            <section class="tour-section tour-section--cta">
                <div class="row" data-reveal>
                    <div class="cta">
                        <h2 class="cta__title">Ready for your next adventure?</h2>
                        <p class="cta__price">
                            Only <strong class="cta__price-value">$${tour.price}</strong> per person
                        </p>
                        <a href="index.html#section-book" class="btn btn--white">Book this tour</a>
                    </div>
                </div>
            </section>

            <!-- OTHER TOURS -->
            <section class="tour-section tour-section--alt">
                <div class="u-center-text u-margin-bottom-big" data-reveal>
                    <h2 class="heading-secondary">You might also like</h2>
                </div>
                <div class="row grid grid--2-cols">${others.map(relatedCard).join("")}
                </div>
            </section>
        </main>
${footer}
    </body>
</html>
`;
}

for (const tour of tours) {
    writeFileSync(new URL(`../${pageUrl(tour)}`, import.meta.url), renderTour(tour));
    console.log(`✓ ${pageUrl(tour)}`);
}
