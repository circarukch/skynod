# SkyNod

Vedic astrology website: enter date, time and place of birth to get a free Kundali (birth chart), horoscopes, dasha periods, marriage matching and paid reports.

## Stack

- [Next.js](https://nextjs.org) (App Router) + TypeScript
- Tailwind CSS, responsive and dark-mode aware
- Vitest for unit tests
- Hosted on Vercel

## Run locally

Needs Node.js 22 or newer.

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # unit tests
npm run lint
npm run build
```

## Project layout

- `src/app/page.tsx`: home page with the birth details form
- `src/app/chart/`: results page (reads birth details from the URL)
- `src/components/BirthForm.tsx`, `PlaceSearch.tsx`: form and city search
- `src/lib/birth-details.ts`: types, validation, URL encoding
- `src/lib/geocode.ts`: city lookup (latitude, longitude, time zone) via Open-Meteo

## Roadmap

1. Foundation: responsive site, birth form, city search, Vercel deploy
2. Vedic engine: planet positions, Lahiri ayanamsa, Lagna, Nakshatra, free Kundali and Dasha
3. Accounts, paid PDF reports, marriage matching, Razorpay and Stripe payments
4. Daily and weekly horoscopes, Panchangam, SEO
