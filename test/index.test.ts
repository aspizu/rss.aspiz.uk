it("serves the HTML home page", async () => {
  let response = await exports.default.fetch("https://rss.aspiz.uk/")
  expect(response.status).toBe(200)
  expect(response.headers.get("content-type")).toContain("text/html")
  expect(await response.text()).toContain("<title>Really Stupid Shit</title>")
})

it("fetches the decoded feed URL and renders a blank page with the feed title", async () => {
  using fetch = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValue(
      new Response(
        '<rss version="2.0"><channel><title>Example</title></channel></rss>',
      ),
    )
  let url = new URL("https://rss.aspiz.uk/")
  url.searchParams.set("feed", "https://example.com/rss?a=1&b=2")
  let response = await app.request(url.href)
  expect(fetch).toHaveBeenCalledWith("https://example.com/rss?a=1&b=2")
  expect(response.status).toBe(200)
  expect(response.headers.get("content-type")).toContain("text/html")
  let html = await response.text()
  expect(html).toContain("<title>Example</title>")
  expect(html).toContain("<main></main>")
})

it("rejects unparseable feeds", async () => {
  using fetch = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValue(new Response("not a feed"))
  let response = await app.request("/?feed=https://example.com/rss")
  expect(fetch).toHaveBeenCalledOnce()
  expect(response.status).toBe(502)
})

import {exports} from "cloudflare:workers"
import {expect, it, vi} from "vitest"

import app from "../src/index"
