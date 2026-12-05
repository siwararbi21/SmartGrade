
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],

  server: {
    proxy: {
      "/predict": {
        target: "http://127.0.0.1:5000",
        changeOrigin: true
      },

      "/latest-prediction": {
        target: "http://127.0.0.1:5000",
        changeOrigin: true
      },

      "/clear-latest": {
        target: "http://127.0.0.1:5000",
        changeOrigin: true
      }
    }
  }
});
