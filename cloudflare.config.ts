export default defineConfig({
  worker: {
    name: "rss-aspiz-uk",
    compatibilityDate: "2026-12-08",
    entrypoint,
    env: {
      DB: bindings.d1({
        id: "0d17f04e-0f3a-4232-8e23-c32a00eb5546",
        name: "rss-aspiz-uk",
      }),
    },
    domains: ["rss.aspiz.uk"],
    workersDev: false,
  },
})

import {bindings, defineConfig} from "cf/config"

import * as entrypoint from "./src/index.tsx" with {type: "cf-worker"}
