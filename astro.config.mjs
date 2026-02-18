// @ts-check
import { defineConfig, envField } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

// https://astro.build/config
export default defineConfig({
  adapter: cloudflare(),

  // Static by default — pages are pre-rendered at build time.
  // Individual routes can opt into SSR with `export const prerender = false`.
  output: 'static',

  env: {
    schema: {
      // Server-side only — never exposed to the client bundle.
      // Set these in Cloudflare dashboard or .env for local dev.
      AXIOM_TOKEN: envField.string({ context: 'server', access: 'secret' }),
      AXIOM_DATASET: envField.string({ context: 'server', access: 'secret' }),
    },
  },
});