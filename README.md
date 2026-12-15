# Central C-Store — Storefront

The customer-facing website of Central C-Store, built with Next.js 16 (App Router), React 19, Tailwind CSS v4
and TanStack Query.

Everything the shopper sees is managed from the CCstore admin panel (Laravel backend): the homepage sections,
navigation menu, categories, brands, products, banners, footer and site settings. The storefront holds no
hard-coded store content.

## Features

- CMS-driven homepage: hero, category strip, deals countdown, product rows, brand logos, banners.
- Category menu with sub-category flyouts and admin-chosen icons.
- Product listings by category, sub-category, brand, sale, new, featured and best sellers, with filters kept
  in the URL. The heading names the selected brand(s), for example "Arctic Rush · Beverages".
- Product pages with variants for grouped products, wishlist and compare.
- Cart (stored in the browser for guests, on the account for signed-in buyers) and checkout with saved addresses.
- Buyer accounts: register, sign in, password reset, profile, addresses and order history.

## Requirements

- Node.js 20 or later
- The CCstore backend running (it serves the API, the images and the admin panel)

## Setup

```bash
npm install
cp .env.example .env.local   # then set NEXT_PUBLIC_API_URL to the backend address
npm run dev                  # http://localhost:3000
```

On Windows behind a TLS-inspecting proxy, run npm with `NODE_OPTIONS=--use-system-ca`.

## Environment variables

See [.env.example](.env.example). The main ones:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Backend origin, without `/api` |
| `NEXT_PUBLIC_HOMEPAGE_CLIENT` | Homepage configuration to load (`central-cstore`) |
| `NEXT_PUBLIC_SITE_URL` | Public address of the storefront (canonical URLs, sitemap) |
| `REVALIDATE_SECRET` | Shared with the backend so admin changes show up immediately |

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (Vitest) |
