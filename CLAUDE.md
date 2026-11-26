# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Casa Pipo is a static, single-page landing page (pt-BR) for a pet shop in Manaus, built as a portfolio project. There is no build step, package manager, linter or test suite: open `index.html` directly in a browser, or publish the folder to any static host. Not a git repository.

## Structure

- `index.html`: the whole page. Sections in order: hero (`#inicio`), purple marquee band, service strip (`#servicos`), grooming (`#banho`), scroll story "Um dia na Casa Pipo" (`#dia`), products (`#produtos`), green delivery card (`#delivery`), FAQ (`#faq`), purple closing CTA with spinning badge, black footer. It has `noindex,nofollow` on purpose. Icons are an inline SVG sprite referenced via `<use href="#i-...">`.
- `css/style.css`: single stylesheet. Design tokens are CSS variables at the top (`--purple #602dc4`, `--purple-deep`, `--yellow #ffca36`, `--green #4f9c0d`, `--cream`, `--ink`, easing curves). Fonts are self-hosted via `@font-face` (Fredoka One for headings, Inter for body/buttons) from `assets/fonts`, with OFL licenses.
- `js/vendor/`: GSAP 3.12.5 and ScrollTrigger, vendored so the page works offline. Loaded with `defer` before `js/main.js`.
- `js/main.js`: vanilla JS.
  - Mobile menu (`.menu-toggle` / `#nav-links`), sticky header that compacts (`header.scrolled`), active nav link via IntersectionObserver.
  - A single `<dialog id="booking">` reused for everything. Elements with `data-book` open the grooming form; elements with `data-query="..."` open the dialog in "result" mode with that text. Submitting builds an editable plain-text message to copy; nothing is sent anywhere. Dialog enter/exit is CSS (`@starting-style`).
  - `initMotion()` runs only if GSAP loaded. All movement lives inside `gsap.matchMedia()`, with a `prefers-reduced-motion: reduce` branch that only fades. Infinite loops (marquee, blob, bubbles, badge) are created `paused` and toggled by `loopWhileVisible` so they stop offscreen.

## Motion conventions

- Content is visible by default; GSAP animates *from* hidden states. The inline head script adds `js` and `pre` classes; `pre` hides only the hero until `main.js` removes it (2.5s safety timeout).
- Reveal hooks in markup: `data-reveal="mask"` on headings whose lines are wrapped as `<span class="ln"><span>…</span></span>`; `data-reveal="img"` (clip-path reveal), `"up"`, `"stagger"` (animates direct children). New headings/sections should reuse these rather than adding one-off tweens.
- Story steps get `.on` via ScrollTrigger (stamp lights up); `.trail-fill` scales with scroll. Without GSAP, all steps are set `.on`.
- Hover motion is carried by children (icons, `::before` fills, images inside `overflow:hidden`), never by moving the hovered element itself.

## Conventions to preserve

- Present it as "Projeto de portfólio", not as a fictional brand.
- The demo is intentionally offline: no data submission, no real bookings, no WhatsApp number. Don't add network calls or a phone number, or invent business facts (hours, prices, address).
- Brand assets come from the original Figma vectors; keep the palette (purple, yellow, green, black, white) and logo usage (purple logo in header, `logo-negativa.svg` in footer, paw `favicon.svg`).
- Copy is in Brazilian Portuguese.
