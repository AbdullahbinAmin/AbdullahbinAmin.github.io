// Serves dist/ in the foreground for the tests. `astro preview` may detach into the background.
import { preview } from 'astro';
await preview({ logLevel: 'error', server: { port: Number(process.argv[2] ?? 4398) } });
