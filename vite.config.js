import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// KAMP v3 — Vite 설정
export default defineConfig({
  base: "./",
  plugins: [react()],
  build: {
    outDir: "dist",
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        manualChunks: { react: ["react", "react-dom"] }
      }
    }
  },
  server: { port: 5173 }
});
