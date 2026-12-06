import { defineConfig } from "vite";

export default defineConfig({
  server: {
    // Em desenvolvimento, /api vai para o Worker local (npm run worker:dev).
    proxy: { "/api": "http://localhost:8787" },
  },
});
