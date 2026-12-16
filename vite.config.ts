export default defineConfig({
  plugins: [cloudflare()],
  resolve: {tsconfigPaths: true},
})

import {cloudflare} from "@cloudflare/vite-plugin"
import {defineConfig} from "vite"
