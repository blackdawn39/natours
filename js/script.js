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

    // A click on the dialog itself (not its content) is a click on the backdrop
    popup.addEventListener("click", (e) => {
        if (e.target === popup) popup.close();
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

function updateThemeButton() {
    if (!themeToggle) return;
    const isDark = root.dataset.theme === "dark";
    themeToggle.setAttribute("aria-pressed", String(isDark));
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

window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
    let saved = null;
    try {
        saved = localStorage.getItem("theme");
    } catch {
        /* ignore */
    }
    if (!saved) setTheme(e.matches ? "dark" : "light", false);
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
   The background video (~2 MB) is downloaded only near the Stories section.
------------------------------------------------------------------- */
const video = document.querySelector(".bg-video__content");

function loadVideo() {
    video.querySelectorAll("source[data-src]").forEach((source) => {
        source.src = source.dataset.src;
        source.removeAttribute("data-src");
    });
    video.load();
    if (!prefersReducedMotion) video.play().catch(() => {});
}

if (video) {
    if ("IntersectionObserver" in window) {
        const videoObserver = new IntersectionObserver(
            (entries, observer) => {
                if (!entries[0].isIntersecting) return;
                loadVideo();
                observer.disconnect();
            },
            { rootMargin: "300px" },
        );
        videoObserver.observe(video);
    } else {
        loadVideo();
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
    for (const key of ["valueMissing", "tooShort", "typeMismatch"]) {
        if (validity[key]) return fieldMessages[key] || field.validationMessage;
    }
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
        const name = form.elements.namedItem("name").value.trim().split(" ")[0];
        successMessage.textContent = `Thank you, ${name}! This is a demo site, so no booking was made and your details were not sent or saved.`;
        successMessage.hidden = false;
        form.hidden = true;
        form.reset();
    });
}
