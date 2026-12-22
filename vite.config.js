import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

// Moon City (public/city) is the front page; public/index.html is a copy of its index.html, keep them the same.
// The old Rocket site is the archive at /rocket/ (static, public/rocket).
// BigBrain Island is the Vite app at /island/.
export default defineConfig({
  build: {
    rollupOptions: {
      input: { island: fileURLToPath(new URL('./island/index.html', import.meta.url)) },
    },
  },
});
