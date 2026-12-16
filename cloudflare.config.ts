export default defineConfig({
  worker: {
    name: "rss-aspiz-uk",
    compatibilityDate: "2026-12-08",
    entrypoint,
    domains: ["rss.aspiz.uk"],
    workersDev: false,
  },
})

import {defineConfig} from "cf/config"

import * as entrypoint from "./src/index.tsx" with {type: "cf-worker"}
