"use strict";

// This file runs on both the home page and the tour detail pages.
// Each section is skipped silently if its element is not on the page.

const root = document.documentElement;
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ------------------------------------------------------------------
   1. NAVIGATION
   The menu closes when a link is clicked or Esc is pressed.
------------------------------------------------------------------- */
const navToggle = document.getElementById("navi-toggle");

if (navToggle) {
    document.querySelectorAll(".navigation__link").forEach((link) => {
        link.addEventListener("click", () => {
            navToggle.checked = false;
        });
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && navToggle.checked) {
            navToggle.checked = false;
            navToggle.focus();
        }
    });
}

/* ------------------------------------------------------------------
   2. POPUP (<dialog>)
   The browser handles closing with Esc and focus management.
   Added here: clicking the backdrop closes it.
------------------------------------------------------------------- */
const popup = document.getElementById("popup");

if (popup) {
    document.querySelectorAll("[data-open-popup]").forEach((trigger) => {
        trigger.addEventListener("click", (e) => {
            e.preventDefault();
            popup.showModal();
        });
    });

    // A click on the dialog itself (not its content) is a click on the backdrop.
    // The press must start there too: selecting text and releasing outside must not close it.
    let pressedBackdrop = false;
    popup.addEventListener("pointerdown", (e) => {
        pressedBackdrop = e.target === popup;
    });
    popup.addEventListener("click", (e) => {
        if (e.target === popup && pressedBackdrop) popup.close();
    });

    document.querySelectorAll("[data-close-popup]").forEach((link) => {
        link.addEventListener("click", () => popup.close());
    });
}

/* ------------------------------------------------------------------
   3. THEME (light / dark)
   The small script in <head> sets the initial value (to avoid a flash).
   Follows the system theme until the user makes a choice.
------------------------------------------------------------------- */
const themeToggle = document.querySelector(".theme-toggle");
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

function getSavedTheme() {
    try {
        const saved = localStorage.getItem("theme");
        return saved === "light" || saved === "dark" ? saved : null;
    } catch {
        return null; // localStorage may be unavailable in private windows
    }
}

function updateThemeButton() {
    if (!themeToggle) return;
    const isDark = root.dataset.theme === "dark";
    themeToggle.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
}

function setTheme(theme, remember) {
    root.dataset.theme = theme;
    if (remember) {
        try {
            localStorage.setItem("theme", theme);
        } catch {
            /* localStorage may be unavailable in private windows */
        }
    }
    updateThemeButton();
}

themeToggle?.addEventListener("click", () => {
    setTheme(root.dataset.theme === "dark" ? "light" : "dark", true);
});

function syncTheme() {
    setTheme(getSavedTheme() ?? (systemDark.matches ? "dark" : "light"), false);
}

systemDark.addEventListener("change", () => {
    if (!getSavedTheme()) syncTheme();
});

// The theme may have changed in another tab, or on another page before the Back button
window.addEventListener("storage", (e) => {
    if (e.key === "theme") syncTheme();
});
window.addEventListener("pageshow", (e) => {
    if (e.persisted && getSavedTheme()) syncTheme();
});

updateThemeButton();

/* ------------------------------------------------------------------
   4. SCROLL REVEAL
   [data-reveal] elements slide in as they enter the viewport.
------------------------------------------------------------------- */
const revealElements = document.querySelectorAll("[data-reveal]");

if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
        (entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            });
        },
        { threshold: 0.15, rootMargin: "0px 0px -5% 0px" },
    );
    revealElements.forEach((el) => revealObserver.observe(el));
} else {
    revealElements.forEach((el) => el.classList.add("is-visible"));
}

/* ------------------------------------------------------------------
   5. LAZY VIDEO
   The background video (~2 MB) is downloaded only near the Stories section and
   paused away from it. With reduced motion only the poster is shown.
------------------------------------------------------------------- */
const video = document.querySelector(".bg-video__content");

function loadVideo() {
    video.querySelectorAll("source[data-src]").forEach((source) => {
        source.src = source.dataset.src;
        source.removeAttribute("data-src");
    });
    video.load();
}

if (video && !prefersReducedMotion) {
    if ("IntersectionObserver" in window) {
        const videoObserver = new IntersectionObserver(
            (entries) => {
                if (!entries.at(-1).isIntersecting) {
                    video.pause();
                    return;
                }
                if (video.querySelector("source[data-src]")) loadVideo();
                video.play().catch(() => {});
            },
            { rootMargin: "300px" },
        );
        videoObserver.observe(video);
    } else {
        loadVideo();
        video.play().catch(() => {});
    }
}

/* ------------------------------------------------------------------
   6. FORM VALIDATION
   Shows clear messages below each field instead of the browser's default
   bubbles. A thank-you message appears after a successful submit.
------------------------------------------------------------------- */
const form = document.querySelector(".form");
const successMessage = document.querySelector(".form__success");

const messages = {
    name: {
        valueMissing: "Please enter your full name.",
        tooShort: "Your name should be at least 3 characters long.",
    },
    email: {
        valueMissing: "Please enter your email address.",
        typeMismatch: "Please enter a valid email address, like name@example.com.",
    },
    size: {
        valueMissing: "Please choose a tour group size.",
    },
};

function getErrorMessage(field) {
    const { validity } = field;
    const fieldMessages = messages[field.name] || {};

    // The browser counts spaces as characters, so text is checked again without them
    const length = field.value.trim().length;
    const valueMissing = validity.valueMissing || length === 0;
    const tooShort = length < field.minLength; // minLength is -1 when not set

    if (valueMissing) return fieldMessages.valueMissing;
    if (tooShort) return fieldMessages.tooShort;
    if (validity.typeMismatch) return fieldMessages.typeMismatch;
    return "";
}

function validateField(field) {
    const message = getErrorMessage(field);
    const errorElement = document.getElementById(`${field.name}-error`);
    errorElement.textContent = message;

    // In a radio group the error state applies to every option
    const group = field.type === "radio" ? form.querySelectorAll(`[name="${field.name}"]`) : [field];
    group.forEach((input) => input.setAttribute("aria-invalid", String(Boolean(message))));

    return !message;
}

if (form) {
    // Set here, not in the HTML, so the browser still validates when JS is off
    form.noValidate = true;

    const fields = [
        form.elements.namedItem("name"),
        form.elements.namedItem("email"),
        form.querySelector('[name="size"]'),
    ];

    // Once an error is shown, update it as the user types
    form.addEventListener("input", (e) => {
        if (e.target.getAttribute("aria-invalid") === "true") validateField(e.target);
    });
    form.addEventListener("change", (e) => {
        if (e.target.type === "radio") validateField(e.target);
    });

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const results = fields.map(validateField);
        const firstInvalid = fields[results.indexOf(false)];

        if (firstInvalid) {
            firstInvalid.focus();
            return;
        }

        // Demo site: form data is never sent or saved
        const name = form.elements.namedItem("name").value.trim().split(/\s+/)[0];
        successMessage.textContent = `Thank you, ${name}! This is a demo site, so no booking was made and your details were not sent or saved.`;
        successMessage.hidden = false;
        form.hidden = true;
        form.reset();
        // The focused button is now hidden: move focus so the message is announced
        successMessage.focus();
    });
}
