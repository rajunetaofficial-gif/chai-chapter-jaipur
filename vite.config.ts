import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';
import { networkInterfaces } from 'node:os';

const mobileLink: Plugin = {
  name: 'chai-chapter-mobile-link',
  apply: 'serve',
  configureServer(server) {
    server.httpServer?.once('listening', () => {
      setTimeout(() => {
        const wifiAddresses = new Set(
          Object.entries(networkInterfaces())
            .filter(([name]) => /wi-?fi|wireless|wlan/i.test(name))
            .flatMap(([, addresses]) => (addresses ?? [])
              .filter(address => address.family === 'IPv4' && !address.internal)
              .map(address => address.address)),
        );
        const localUrls = (server.resolvedUrls?.network ?? []).filter(url => {
          const host = new URL(url).hostname;
          return !host.startsWith('169.254.') && !host.includes(':');
        });
        const wifiUrls = localUrls.filter(url => wifiAddresses.has(new URL(url).hostname));
        for (const url of wifiUrls.length ? wifiUrls : localUrls) {
          server.config.logger.info(`  Chai Chapter Mobile (same Wi-Fi/LAN): ${url}`);
        }
      }, 0);
    });
  },
};

export default defineConfig({
  plugins: [react(), tailwindcss(), mobileLink],
  server: {
    host: true,
    port: 5186,
    strictPort: true,
  },
  build: {
    rollupOptions: {
      input: {
        home: fileURLToPath(new URL('./index.html', import.meta.url)),
        menu: fileURLToPath(new URL('./menu/index.html', import.meta.url)),
        privacy: fileURLToPath(new URL('./privacy-policy/index.html', import.meta.url)),
        faqs: fileURLToPath(new URL('./faqs/index.html', import.meta.url)),
      },
    },
  },
});
