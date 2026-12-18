import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    host: '0.0.0.0',       // listen on all addresses (LAN + tailnet)
    port: 5173,
    allowedHosts: [
      '6040d85568f5.ngrok-free.app', // your ngrok URL
      '.ts.net',                      // Tailscale MagicDNS hostnames
    ],
    cors: false,
    proxy: {
      // Keep dev behavior identical to nginx: /api/* -> backend on :8000
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        ws: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  }
});
