// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// GitHub Pages USER site (kumarsaravana001.github.io) — served from the domain root.
export default defineConfig({
  site: "https://kumarsaravana001.github.io",
  base: "/",
  trailingSlash: "ignore",
  integrations: [sitemap()],
});
