# Architecture, launch and rollback

## Decisions

**Astro, static output.** The old site was one hand-written HTML page. With 18 pages, plain HTML would mean copying the header, footer and metadata into every file. Astro gives shared layouts and checked content, and still ships plain HTML. The cost is a build step and occasional updates. React and Tailwind would have added weight without solving a problem here.

**The hero scene is drawn twice.** `src/data/scene.ts` describes it once. At build time it becomes isometric SVG, which is what every visitor sees first and what phones, slow machines, reduced-motion users and browsers without JavaScript keep. On a desktop with a real graphics chip, Three.js is loaded after the page is idle and draws the same scene on a canvas in the same projection. It is a separate file and never blocks the page. Add `?webgl=0` or `?webgl=1` to the address to force either one. This replaces the December 2026 decision not to use Three.js.

**No React, GSAP or Framer Motion.** Every animation is CSS or a small TypeScript file in `src/scripts/`. Loops run only while they are on screen, in a visible tab, and not at all for visitors who ask for reduced motion.

**Simulations stay simulations.** The terminal runs a fixed list of commands in the browser. The pipeline and the monitoring demo use made-up data and say so on the page. None of them sends a request anywhere.

**Security policy in a meta tag.** GitHub Pages cannot send custom headers. Astro writes a Content Security Policy with script hashes into each page. A meta tag cannot set `frame-ancestors`, HSTS or `X-Content-Type-Options`. Those need a proxy such as Cloudflare in front of the site.

**No syntax colouring in code blocks.** Astro's highlighter uses inline styles, which the policy blocks on purpose.

**Overrides in package.json.** `css-select`, `domutils` and `ws` replace versions with known advisories inside build and test tools. Remove them once those tools have moved on.

## Launch, in this order

The order matters. While Pages is set to "Deploy from a branch", merging would publish the source files and the homepage would disappear.

1. Wait until all checks on the pull request are green.
2. Go to repository Settings, Pages, Build and deployment, and change Source to **GitHub Actions**. The current site stays online.
3. Check that the custom domain still says `abdullahbinamin.dev` and that Enforce HTTPS is on.
4. Merge the pull request. The `Site` workflow tests and deploys.
5. Open the site, then submit `https://abdullahbinamin.dev/sitemap.xml` in Search Console.

## Rollback

**A bad change after launch:** revert the commit on `main`. The workflow deploys the earlier version again.

**Back to the old site:**

1. Revert the merge commit on `main`. The old `index.html` returns to the repository root. The deploy workflow is removed by the same revert.
2. In Settings, Pages, set Source back to **Deploy from a branch**, `main`, `/ (root)`.

The last commit of the old site is `7573258`.

## Switching on the optional parts

All of them are in `src/site.config.mjs`. Each part, including its line in the security policy and on the privacy page, appears only when its value is filled in.

| Setting | Effect |
|---|---|
| `bookingUrl` | Booking buttons open this link instead of `/contact/` |
| `web3formsKey` | Contact form appears. The key is public by design |
| `cloudflareAnalyticsToken` | Cloudflare Web Analytics loads |
| `ga4Id` | Asks visitors about Google Analytics and loads it only after a yes. Events are in `src/scripts/analytics.ts` |
| `bingVerification` | Bing Webmaster Tools tag |
| `email` | Change after Cloudflare Email Routing works |

In Web3Forms, restrict the key to this domain if your plan allows it, and watch for spam. The form has a hidden trap field, which stops only simple bots.
