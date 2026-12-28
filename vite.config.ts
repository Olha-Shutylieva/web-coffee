import { resolve } from "node:path";
import { defineConfig } from "vite";
import { cspPlugin } from "./csp-plugin";
import { htmlPartials } from "./html-partials";

export default defineConfig({
  base: "/web-coffee/",
  plugins: [htmlPartials(), cspPlugin()],
  build: {
    rolldownOptions: {
      input: {
        index: resolve(import.meta.dirname, "index.html"),
        details: resolve(import.meta.dirname, "details.html"),
        about: resolve(import.meta.dirname, "about.html"),
        admin: resolve(import.meta.dirname, "admin.html"),
        adminEdit: resolve(import.meta.dirname, "admin-edit.html"),
        notFound: resolve(import.meta.dirname, "404.html"),
      },
    },
  },
});
