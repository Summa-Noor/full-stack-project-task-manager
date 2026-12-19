/**
 * vite.config.js
 * What: Configures Vite (dev server + build tool).
 * Why: Registers the React plugin and the Tailwind CSS plugin.
 */
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // strictPort: fail loudly if 5173 is busy, because the backend CORS setting
  // (CLIENT_URL) expects EXACTLY this address.
  server: { port: 5173, strictPort: true },
});
