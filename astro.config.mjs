import { defineConfig } from "astro/config"
import sitemap from "@astrojs/sitemap"
import { satteri } from "@astrojs/markdown-satteri"
import lazyEmbeds from "./src/lib/lazy-embeds.mjs"

export default defineConfig({
  site: "https://riz.kim",
  output: "static",
  compressHTML: true,
  integrations: [sitemap()],
  markdown: { processor: satteri({ mdastPlugins: [lazyEmbeds], features: { smartPunctuation: true } }) },
  build: { format: "directory" },
})
