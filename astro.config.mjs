import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://jakubmigac.net",
  integrations: [sitemap()],
  devToolbar: {
    enabled: false,
  },
});
