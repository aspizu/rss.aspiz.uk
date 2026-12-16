it("serves the HTML home page", async () => {
  let response = await exports.default.fetch("https://rss.aspiz.uk/")
  expect(response.status).toBe(200)
  expect(response.headers.get("content-type")).toContain("text/html")
  expect(await response.text()).toContain("<h1>rss.aspiz.uk</h1>")
})

import {exports} from "cloudflare:workers"
import {expect, it} from "vitest"
