export default defineConfig({
  plugins: [cloudflareTest({config: true})],
  resolve: {tsconfigPaths: true},
  test: {provide: {migrations: await readD1Migrations("migrations")}},
})

import {cloudflareTest, readD1Migrations} from "@cloudflare/vitest-plugin"
import {defineConfig} from "vitest/config"
