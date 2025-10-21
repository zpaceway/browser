import { defineConfig } from "vite";
// @ts-expect-error - Module resolution issue with @tailwindcss/vite
// eslint-disable-next-line import/no-unresolved
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [tailwindcss()],
});
