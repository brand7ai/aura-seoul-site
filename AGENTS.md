# Rules for AI coding agents editing this site

Static site, no build step. Three language pages share one stylesheet and one script.

- Pages: `index.html` (ko), `en/index.html`, `ja/index.html`. They have the same structure and the same ids/classes. When you change a fact (price, gift, address, phone, schedule, policy), change it in **all three** files and keep the translations equivalent.
- All page content sits inside `<div class="aura-content" lang="xx">`. Every CSS rule in `assets/css/style.css` is scoped under `.aura-content`; keep new rules scoped the same way.
- UI strings that JavaScript writes (date labels, form errors, slideshow labels) live in the `TEXT` object at the top of `assets/js/main.js`, one entry per language.
- Asset paths are absolute from the site root (`/assets/...`). Keep them that way so the `/en/` and `/ja/` pages work.
- Booking form (`#reserveForm`): do not remove `name="booking"`, `data-netlify="true"`, `netlify-honeypot`, or the hidden inputs `form-name`, `lang`, `bot-field`, `schedule`. Netlify Forms depends on them. Keep field `name` attributes identical across the three pages.
- The site is in a link-only preview: keep `<meta name="robots" content="noindex, nofollow">` in all three pages and the `_headers` file until the owner says to launch publicly.
- Never make the form show the success message unless the POST succeeded.
- Do not invent reviews, ratings, results, medical claims, prices, or business details. Leave placeholders visible and tell the owner.
- Check your change at 390px and 1440px widths before committing.
