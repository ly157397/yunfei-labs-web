# yunfei-labs-web

Promotional website for **Yunfei Labs**, the AI and quantitative research lab of **Yunfei Group**: [https://yunfeilabs.com](https://yunfeilabs.com).

Group site: [https://yunfeigroup.xyz](https://yunfeigroup.xyz).

This repository is a static site published from the root of the `main` branch with the custom domain `yunfeilabs.com` (see the `CNAME` file). No build step is required.

## Contents

- `index.html` — site markup
- `privacy.html` — privacy policy (form/FormSubmit disclosure)
- `404.html` — branded not-found page (noindex)
- `styles.css` — styles, no external CDN
- `app.js` — capability switcher, inquiry pills, form validation + FormSubmit submission, email copy, telemetry
- `favicon.svg` — YL monogram
- `CNAME` — custom domain
- `robots.txt` — crawler rules
- `sitemap.xml` — sitemap for search engines
- `og.png` — 1200×630 social share image (Open Graph / Twitter card)
- `.nojekyll` — serve files as-is

## Local preview

```bash
python3 -m http.server 8080
```

Then open `http://127.0.0.1:8080/`.
