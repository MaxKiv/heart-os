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
    host: '0.0.0.0',       // listen on all addresses
    port: 5173,            // (optional) force port
    allowedHosts: [
      '6040d85568f5.ngrok-free.app', // your ngrok URL
    ],
    cors: false,
  }
});
