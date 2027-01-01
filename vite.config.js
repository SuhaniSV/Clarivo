import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // GitHub Pages hosts this repository under /Clarivo/; local and Vercel builds stay at /.
  base: process.env.GITHUB_ACTIONS === "true" ? "/Clarivo/" : "/",
  server: { port: 5173 },
});
