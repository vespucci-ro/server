// @ts-check
import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import vue from '@astrojs/vue';
import node from '@astrojs/node'; // Ensure this is installed: npx astro add node
import compression from 'compression';

export default defineConfig({
  // Switch back to 'server' to support API routes
  output: 'server',

  devToolbar: { enabled: false },

  adapter: node({
    mode: 'standalone' // Creates a standalone server file
  }),

  integrations: [
    vue(),
    tailwind(),

  ].filter(Boolean),

  vite: {
    server: {
      allowedHosts: ['raisen.go.ro'],
      warmup: {
        clientFiles: [
          './src/**/*.vue'
        ]
      }
    },
    plugins: [{
      name: 'vite-plugin-dev-compress',
      configureServer(server) {
        // use() adds middleware to Vite's internal Connect app
        const devCompression = compression({
          threshold: 0,
          level: 6
        });

        server.middlewares.use((req, res, next) => {
          devCompression(
            /** @type {any} */ (req),
            /** @type {any} */ (res),
            next
          );
        });
      },
    }],
    build: {
      cssMinify: true,
      minify: 'terser',
      chunkSizeWarningLimit: 1000
    }
  }
});
