// @ts-check
import {defineConfig, envField, fontProviders} from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import react from '@astrojs/react';

import netlify from '@astrojs/netlify';
import node from '@astrojs/node';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://aimerypellerin.fr',

  vite: {
    plugins: [tailwindcss()],
    ssr: {
      noExternal: [
        '@heroui/react',
        '@react-aria/ssr',
        '@react-aria/util',
        // bundled so the self-hosted image needs no node_modules at
        // runtime: it is the only dependency the built server imports
        'resend'
      ],
    },
  },

  integrations: [react(), sitemap({filter: (page) => !/\/(404|500)\/?$/.test(page)})],

  fonts: [{
    provider: fontProviders.fontsource(),
    name: "Ubuntu",
    cssVariable: "--font-ubuntu",
  }, {
    provider: fontProviders.fontsource(),
    name: "Ubuntu Mono",
    cssVariable: "--font-ubuntu-mono",
  }],

  // read at runtime by the contact route, never inlined into the build
  env: {
    schema: {
      RESEND_API_KEY: envField.string({context: 'server', access: 'secret', optional: true}),
      CONTACT_TO_EMAIL: envField.string({context: 'server', access: 'secret', optional: true}),
      CONTACT_FROM_EMAIL: envField.string({context: 'server', access: 'secret', optional: true}),
    },
  },

  // the site has no edge functions, and their dev emulation sometimes fails to start its Deno server
  // Two deploy targets from one codebase: Netlify stays the fallback, so
  // its build must keep working. SELF_HOST is set only by the Dockerfile.
  adapter: process.env.SELF_HOST
    ? node({mode: 'standalone'})
    : netlify({devFeatures: {edgeFunctions: false}})
});