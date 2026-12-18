import process from "node:process";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
// VITE_BASE_PATH lets GitHub Pages serve the app from the project subpath
// (/React-Vite-Tailwind/) without breaking local dev at the root.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    base: env.VITE_BASE_PATH || "/",
    plugins: [react()],
    test: {
      environment: "node",
    },
  };
});
