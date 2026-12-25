# FairPayout

**Know what you're owed.**

FairPayout is an independent compensation checker website. It starts with UK261/EU261 flight delay compensation, then expands to train delays, broadband outages and bill errors for visitors in the UK, EU, US and Australia.

## Current version (v2, live at https://getfairpayout.vercel.app)
- 29 pages: homepage, 5 checkers (flight UK261/EU261, train Delay Repay, broadband Ofcom, US DOT refunds, Australia rights), 10 airline guides + index, 5 guides + claim letter generator, About/Contact/Editorial/Privacy/Affiliate pages
- Trust Shield logo (SVG light/dark/icon), favicon, social share image
- Shared CSS/JS in `assets/`, FAQ schema, canonical/OG tags, robots.txt and sitemap.xml
- Rules last checked 26 Dec 2026 against CAA, Ofcom, National Rail, US DOT and ACCC sources
- Next after build: Google Analytics 4 + Google Search Console, then partner research; AdSense later after traffic

## Deploy plan
1. Push this repository to GitHub (`fairpayout`).
2. Import the GitHub repository into Vercel as a static site. No build command is required; output/root directory is the repository root.
3. Use the free `*.vercel.app` URL for testing, Google Analytics and Search Console.
4. Later, connect the real domain (planned: `getfairpayout.com`, subject to purchase approval) in Vercel, update canonical URLs/sitemap/contact email, and redeploy.

## Trust rules
- No fake reviews, testimonials, addresses or affiliation claims.
- Official sources and last-checked dates for compensation rules.
- Clear affiliate disclosure before partner links.
- Guidance only, not legal advice. FairPayout does not handle claims or guarantee outcomes.

## Local preview
Open `index.html` in a browser, or serve the folder with any static file server.
