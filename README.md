# PINK NEST — All My AI, One Home.

![PINK NEST product site](docs/preview.png)

**Live:** https://pink-team-ai.github.io/pink-nest/

One-page product site for **PINK NEST**, the multi-agent AI collaboration and
orchestration workspace built by **Hyperpink Inc. (주식회사 하이퍼핑크)**.

Built for startup-credit applications (AWS Activate Founders, Microsoft for Startups)
and as the public product page for early access.

## Stack

Static HTML, CSS and a small vanilla JS file. No build step, no dependencies.

```
index.html      page markup (English default, Korean via the KR/EN toggle)
styles.css      design system + layout
app.js          language toggle, sticky header, scroll reveal
assets/
  pink-nest-hero.jpg       key art (supplied)
  pink-nest-characters.jpg cropped agent art from the key art
  og-image.png             1200×630 share card
  favicon.svg              four-petal mark
```

## Local preview

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

## Editing

- **Copy**: every string is written twice, in `data-en` / `data-ko` attributes on the
  same element. Edit both or the toggle will show a stale line.
- **Colour / type**: tokens at the top of `styles.css`
  (cream `#FFF9FB`, pink `#FF3E8A`, charcoal `#1D1E22`, Pretendard/Inter).
- **Links**: contact buttons are `mailto:viki77788@gmail.com` until a waitlist endpoint exists.

## Facts used on the page

- Hyperpink Inc. (주식회사 하이퍼핑크), established July 2022, Seoul, Republic of Korea.
- Contact: viki77788@gmail.com
- No customer counts, logos or testimonials: the use cases are Hyperpink's own workflows,
  and the page says so.

## Deploy

GitHub Pages from the `main` branch root, or any static host (Cloudflare Pages, Netlify).
