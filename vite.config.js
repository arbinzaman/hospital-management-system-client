import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          "react-vendor": ["react", "react-dom", "react-router-dom"],
          "pdf-vendor": ["jspdf", "html2canvas", "react-to-print"],
          "editor-vendor": ["react-quill", "react-calendar", "sweetalert2"],
        },
      },
    },
  },
});
