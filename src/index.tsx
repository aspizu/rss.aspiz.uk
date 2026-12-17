let app = new Hono()
app.use(jsxRenderer())
app.get("/starred", (c) =>
  c.render(
    <Layout title="Starred">
      <h2>Starred</h2>
      <hr />
      <div id="starred"></div>
    </Layout>,
  ),
)

app.get("/", async (c) => {
  let feed = c.req.query("feed")
  if (!feed) {
    return c.render(
      <Layout title="Really Stupid Shit">
        <Homepage />
      </Layout>,
    )
  }
  let since = c.req.query("since") ?? "30d"
  let isPositiveDayCount = /^[1-9]\d*d$/.test(since)
  if (!isPositiveDayCount) {
    return c.text("Expected since in whole days, e.g. 7d", 400)
  }
  let now = new Date(Date.now())
  let cutoff = datefns.subDays(now, Number(since.slice(0, -1)))
  if (!datefns.isValid(cutoff)) {
    return c.text("Since is out of range", 400)
  }
  let feeds = feed.split(";")
  let urls: URL[] = []
  for (let value of feeds) {
    let url = URL.parse(value)
    if (!url || !["http:", "https:"].includes(url.protocol)) {
      return c.text("Invalid feed URL", 400)
    }
    url.hash = ""
    urls.push(url)
  }
  let results = await Promise.all(urls.map(_loadFeedWithCache))
  let entries = results
    .flatMap((result) => result.entries)
    .filter(({date}) => date && date >= cutoff && date <= now)
    .sort((a, b) => Number(b.date) - Number(a.date))
  let titles = results.map((result, i) => result.title ?? feeds[i])
  let title = results.length === 1 ? titles[0] : "Newsfeed"
  let description =
    results.length === 1
      ? results[0].description
      : `${new Intl.ListFormat("en-US").format(titles)}.`
  return c.render(
    <Layout title={title}>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
      <a href="/starred">Starred</a>
      <hr />
      {entries.map((entry) => (
        <FeedEntry {...entry} />
      ))}
    </Layout>,
  )
})

async function _loadFeedWithCache(url: URL) {
  let cached = await env.DB.prepare(
    "SELECT content FROM feeds WHERE url = ? AND julianday(fetched_at) > julianday('now', '-1 hour')",
  )
    .bind(url.href)
    .first<string>("content")
    .catch((error: unknown) => {
      console.error("Feed cache error", error)
      return null
    })
  let content = cached ?? (await _fetchFeedContent(url))
  let data = parseAndNormalizeFeed(content)
  if (cached === null) {
    await env.DB.prepare("INSERT OR REPLACE INTO feeds (url, content) VALUES (?, ?)")
      .bind(url.href, content)
      .run()
      .catch((error: unknown) => console.error("Feed cache error", error))
  }
  return data
}

async function _fetchFeedContent(url: URL) {
  let response = await fetch(url.href)
  if (!response.ok) {
    throw new HTTPException(502, {message: "Failed to fetch feed"})
  }
  return response.text()
}

export default app

import {env} from "cloudflare:workers"
import * as datefns from "date-fns"
import {Hono} from "hono"
import {HTTPException} from "hono/http-exception"
import {jsxRenderer} from "hono/jsx-renderer"

import {FeedEntry} from "@/components/FeedEntry"
import {Homepage} from "@/components/Homepage"
import {Layout} from "@/components/Layout"
import {parseAndNormalizeFeed} from "@/feed"
