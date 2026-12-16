let app = new Hono()
app.use(jsxRenderer())
app.get("/", async (c) => {
  let feed = c.req.query("feed")
  if (!feed) {
    return c.render(
      <Layout title="Really Stupid Shit">
        <Homepage />
      </Layout>,
    )
  }
  let url = URL.parse(feed)
  if (!url || !["http:", "https:"].includes(url.protocol)) {
    return c.text("Invalid feed URL", 400)
  }
  url.hash = ""
  let data = await _getFeed(url)
  return c.render(<Feed data={data} url={feed} />)
})

async function _getFeed(url: URL) {
  let cached = await env.DB.prepare(
    "SELECT content FROM feeds WHERE url = ? AND julianday(fetched_at) > julianday('now', '-1 hour')",
  )
    .bind(url.href)
    .first<string>("content")
    .catch((error: unknown) => {
      console.error("Feed cache error", error)
      return null
    })
  let content = cached ?? (await _fetchFeed(url))
  let data = _parseFeedOrThrow(content)
  if (cached === null) {
    await env.DB.prepare("INSERT OR REPLACE INTO feeds (url, content) VALUES (?, ?)")
      .bind(url.href, content)
      .run()
      .catch((error: unknown) => console.error("Feed cache error", error))
  }
  return data
}

async function _fetchFeed(url: URL) {
  let response = await fetch(url.href)
  if (!response.ok) {
    throw new HTTPException(502, {message: "Failed to fetch feed"})
  }
  return response.text()
}

function _parseFeedOrThrow(content: string) {
  try {
    return parseFeed(content).feed
  } catch (error: unknown) {
    let feedErrors = [DetectError, MalformedError, ParseError]
    if (feedErrors.some((type) => error instanceof type)) {
      throw new HTTPException(502, {message: "Failed to parse feed", cause: error})
    }
    throw error
  }
}

export default app

import {env} from "cloudflare:workers"
import {DetectError, MalformedError, ParseError, parseFeed} from "feedsmith"
import {Hono} from "hono"
import {HTTPException} from "hono/http-exception"
import {jsxRenderer} from "hono/jsx-renderer"

import {Feed} from "@/components/Feed"
import {Homepage} from "@/components/Homepage"
import {Layout} from "@/components/Layout"
