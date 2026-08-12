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
        // 캐시 전략: 프레임워크/도메인데이터/앱로직을 분리해
        // 앱 수정 시에도 react·core 청크는 브라우저 캐시 재사용
        manualChunks(id) {
          if (id.includes("node_modules")) return "react";
          if (id.includes("src/data/core")) return "core";
        }
      }
    }
  },
  server: { port: 5173 }
});
