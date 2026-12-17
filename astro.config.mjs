import { defineConfig } from 'astro/config';
import { SITE } from './src/site.config.mjs';

const form = Boolean(SITE.web3formsKey);
const analytics = Boolean(SITE.cloudflareAnalyticsToken);

export default defineConfig({
  site: SITE.url,
  trailingSlash: 'always',
  build: { format: 'directory' },
  // Shiki colours code with inline styles, which the CSP below blocks.
  markdown: { syntaxHighlight: false },
  security: {
    // GitHub Pages cannot send custom headers, so the policy ships as a meta tag.
    csp: {
      directives: [
        "default-src 'none'",
        "img-src 'self' data:",
        "font-src 'self'",
        "base-uri 'none'",
        `form-action ${form ? 'https://api.web3forms.com' : "'none'"}`,
        `connect-src 'self'${form ? ' https://api.web3forms.com' : ''}${analytics ? ' https://cloudflareinsights.com' : ''}`,
      ],
      scriptDirective: {
        resources: ["'self'", ...(analytics ? ['https://static.cloudflareinsights.com'] : [])],
      },
      styleDirective: { resources: ["'self'"] },
    },
  },
});
