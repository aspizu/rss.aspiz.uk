export default defineConfig({
  plugins: [cloudflareTest({config: true})],
  resolve: {tsconfigPaths: true},
})

import {cloudflareTest} from "@cloudflare/vitest-plugin"
import {defineConfig} from "vitest/config"
