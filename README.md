# yunfei-labs-web

Product website for **Yunfei Labs**, the AI and quantitative research lab under **Yunfei Group**: [https://yunfeilabs.com](https://yunfeilabs.com).

Group site: [https://yunfeigroup.xyz](https://yunfeigroup.xyz).

This repository is a static site intended for GitHub Pages, published from the root of the `main` branch with the custom domain `yunfeilabs.com` (see the `CNAME` file).

## Contents

- `index.html` — site markup
- `styles.css` — styles, no external CDN
- `favicon.svg` — YL monogram
- `CNAME` — custom domain
- `robots.txt` — crawler rules
- `.nojekyll` — serve files as-is on GitHub Pages

## Local preview

```bash
python3 -m http.server 8080
```

Then open `http://127.0.0.1:8080/`.
