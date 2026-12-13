import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  root: path.resolve(import.meta.dirname, "web"),
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "web/src"),
    },
  },
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/client"),
    emptyOutDir: true,
    sourcemap: false,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "charts-vendor",
              test: /node_modules[\\/](recharts|d3-|victory-vendor)/,
              priority: 20,
            },
            {
              name: "ui-vendor",
              test: /node_modules[\\/](@radix-ui|lucide-react)/,
              priority: 15,
            },
            {
              name: "react-vendor",
              test: /node_modules[\\/](react|react-dom)/,
              priority: 10,
            },
          ],
        },
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8787",
        changeOrigin: true,
      },
      "/digest": {
        target: "http://127.0.0.1:8787",
        changeOrigin: true,
        bypass(req) {
          // Only proxy `/digest/:date/email` to the Worker; serve SPA for `/digest/:date`
          if (req.url && /^\/digest\/[^/]+\/email(?:\?.*)?$/.test(req.url)) {
            return undefined;
          }
          return "/index.html";
        },
      },
    },
  },
});
