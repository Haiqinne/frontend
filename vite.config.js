import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5175,
    proxy: {
      // API requests → Spring Boot
      "/api": {
        target: "http://localhost:8080",
        changeOrigin: true,
        secure: false,
      },
      // Ảnh sản phẩm: /images/1.jpg → http://localhost:8080/images/1.jpg
      "/images": {
        target: "http://localhost:8080",
        changeOrigin: true,
        secure: false,
      },
      // Upload file tĩnh
      "/uploads": {
        target: "http://localhost:8080",
        changeOrigin: true,
        secure: false,
      },
    },
  },
});