declare module "vitest" {
  interface ProvidedContext {
    migrations: D1Migration[]
  }
}

beforeAll(() => applyD1Migrations(env.DB, inject("migrations")))

it("serves the HTML home page", async () => {
  let response = await exports.default.fetch("https://rss.aspiz.uk/")
  expect(response.status).toBe(200)
  expect(response.headers.get("content-type")).toContain("text/html")
  expect(await response.text()).toContain("<title>Really Stupid Shit</title>")
})

it("fetches the decoded feed URL once and renders the cached feed", async () => {
  using fetch = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValue(
      new Response(
        '<rss version="2.0"><channel><title>Example</title><description>Updates</description></channel></rss>',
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
  expect(html).toContain("<h2>Example</h2>")
  expect(html).toContain("<p>Updates</p>")

  let cached = await app.request(url.href)
  expect(await cached.text()).toBe(html)
  expect(fetch).toHaveBeenCalledOnce()
})

it("renders only the last 30 days of entries, newest first", async () => {
  using _now = vi.spyOn(Date, "now").mockReturnValue(Date.parse("2025-01-31T00:00:00Z"))
  using _fetch = vi.spyOn(globalThis, "fetch").mockImplementation(async (url) => {
    if (url === "https://example.com/atom") {
      return new Response(`<feed xmlns="http://www.w3.org/2005/Atom">
        <entry><title>Undated</title></entry>
        <entry><title>Expired</title><published>2024-12-31T23:59:59Z</published></entry>
        <entry><title>Future</title><published>2025-02-01T00:00:00Z</published></entry>
        <entry><title>Oldest</title><published>2025-01-01T00:00:00Z</published></entry>
        <entry><title>Newest</title><updated>2025-01-03T00:00:00Z</updated></entry>
      </feed>`)
    }
    return new Response(`<rss version="2.0"><channel>
      <item><title>Middle</title><pubDate>Thu, 02 Jan 2025 00:00:00 GMT</pubDate></item>
    </channel></rss>`)
  })
  let url = "/?feed=https://example.com/atom;https://example.com/mixed-rss"
  let response = await app.request(url)
  let html = await response.text()
  expect(html).toMatch(/Newest.*Middle.*Oldest/s)
  expect(html).not.toMatch(/Undated|Expired|Future/)

  let recent = await (await app.request(`${url}&since=29d`)).text()
  expect(recent).toMatch(/Newest.*Middle/s)
  expect(recent).not.toContain("Oldest")
})

it.each(["", "0d", "-1d", "1.5d", "7", "7h", "999999999d"])(
  "rejects invalid since %j",
  async (value) => {
    let response = await app.request(`/?feed=https://example.com/rss&since=${value}`)
    expect(response.status).toBe(400)
  },
)

it("caches all feeds and lists their titles under Newsfeed", async () => {
  using fetch = vi.spyOn(globalThis, "fetch").mockImplementation(async (url) => {
    let title = url === "https://example.com/first" ? "First" : "Second"
    return new Response(
      `<rss version="2.0"><channel><title>${title}</title></channel></rss>`,
    )
  })
  let url = "/?feed=https://example.com/first;https://example.com/second"
  let html = await (await app.request(url)).text()
  expect(html).toContain("<title>Newsfeed</title>")
  expect(html).toContain("<h2>Newsfeed</h2>")
  expect(html).toContain("<p>First and Second.</p>")
  expect(fetch).toHaveBeenCalledWith("https://example.com/second")
  expect(await (await app.request(url)).text()).toBe(html)
  expect(fetch).toHaveBeenCalledTimes(2)
})

it("refreshes and caches a feed when it reaches one hour old", async () => {
  let feed = "https://example.com/updates"
  let old = '<rss version="2.0"><channel><title>Old</title></channel></rss>'
  await env.DB.prepare("INSERT INTO feeds (url, content, fetched_at) VALUES (?, ?, ?)")
    .bind(feed, old, datefns.subMinutes(new Date(), 59).toISOString())
    .run()
  let content = '<rss version="2.0"><channel><title>New</title></channel></rss>'
  using fetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(content))
  let fresh = await app.request(`/?feed=${feed}`)
  expect(await fresh.text()).toContain("<h2>Old</h2>")
  expect(fetch).not.toHaveBeenCalled()

  await env.DB.prepare("UPDATE feeds SET fetched_at = ? WHERE url = ?")
    .bind(datefns.subHours(new Date(), 1).toISOString(), feed)
    .run()
  let response = await app.request(`/?feed=${feed}`)
  expect(await response.text()).toContain("<h2>New</h2>")
  let fetchedAt = await env.DB.prepare("SELECT fetched_at FROM feeds WHERE url = ?")
    .bind(feed)
    .first<string>("fetched_at")
  expect(fetchedAt).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/)
  let cached = await app.request(`/?feed=${feed}`)
  expect(await cached.text()).toContain("<h2>New</h2>")
  expect(fetch).toHaveBeenCalledOnce()
})

it("renders the Atom heading as plain text even when the feed has links", async () => {
  using _fetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(
    new Response(`<feed xmlns="http://www.w3.org/2005/Atom">
    <title>Example</title>
    <link rel="alternate" href="https://example.com/" />
    <link rel="self" href="https://example.com/atom" />
  </feed>`),
  )
  let response = await app.request("/?feed=https://example.com/feed")
  expect(await response.text()).toContain("<h2>Example</h2>")
})

it("decodes HTML entities in Atom entry titles while escaping markup", async () => {
  let updated = `<updated>${new Date().toISOString()}</updated>`
  using _fetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(
    new Response(`<feed xmlns="http://www.w3.org/2005/Atom">
      <entry>${updated}<title type="html">A &amp;amp; B &amp;lt;b&amp;gt;</title></entry>
      <entry>${updated}<title><![CDATA[Rock &amp; Roll]]></title></entry>
    </feed>`),
  )
  let response = await app.request("/?feed=https://example.com/entities")
  let html = await response.text()
  expect(html).toContain("A &amp; B &lt;b&gt;")
  expect(html).toContain("Rock &amp; Roll")
})

it("shows a byline only when the entry has an author", async () => {
  let updated = `<updated>${new Date().toISOString()}</updated>`
  using _fetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(
    new Response(`<feed xmlns="http://www.w3.org/2005/Atom">
      <entry>${updated}<title>Post</title><link href="https://blog.example.com/post"/></entry>
      <entry>${updated}<title>No link</title></entry>
      <entry>${updated}<author><name>Ada</name></author></entry>
    </feed>`),
  )
  let response = await app.request("/?feed=https://feeds.example.com/authors")
  let html = await response.text()
  expect(html).toContain(
    'Post</a> <span class="feed-entry__hostname">— blog.example.com</span>',
  )
  expect(html.match(/class="feed-entry__hostname"/g)).toHaveLength(1)
  expect(html.match(/class="feed-entry__favicon"/g)).toHaveLength(1)
  expect(html).toContain("https://www.google.com/s2/favicons?domain=blog.example.com")
  expect(html.match(/class="feed-entry__author"/g)).toHaveLength(1)
  expect(html).toContain("by Ada")
})

it("resolves relative links against the feed URL", async () => {
  let updated = new Date().toISOString()
  using _fetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(
    new Response(`<feed xmlns="http://www.w3.org/2005/Atom">
      <entry><updated>${updated}</updated><title>Local</title><link href="post"/></entry>
    </feed>`),
  )
  let response = await app.request("/?feed=https://example.com/blog/feed")
  let html = await response.text()
  expect(html).toContain('href="https://example.com/blog/post"')
})

it("returns a gateway error when the feed is unreachable", async () => {
  using _fetch = vi
    .spyOn(globalThis, "fetch")
    .mockRejectedValue(new TypeError("offline"))
  let response = await app.request("/?feed=https://example.com/offline")
  expect(response.status).toBe(502)
  expect(await response.text()).toBe("Failed to fetch feed")
})

it("rejects unparseable feeds", async () => {
  using fetch = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValue(new Response("not a feed"))
  let response = await app.request("/?feed=https://example.com/rss")
  expect(fetch).toHaveBeenCalledOnce()
  expect(response.status).toBe(502)
  let cached = await env.DB.prepare("SELECT content FROM feeds WHERE url = ?")
    .bind("https://example.com/rss")
    .first()
  expect(cached).toBeNull()
})

import type {D1Migration} from "cloudflare:test"
import {applyD1Migrations} from "cloudflare:test"
import {env, exports} from "cloudflare:workers"
import * as datefns from "date-fns"
import {beforeAll, expect, inject, it, vi} from "vitest"

import app from "../src/index"
