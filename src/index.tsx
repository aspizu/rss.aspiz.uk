let app = new Hono()
app.use(jsxRenderer(Layout))
app.get("/", async (c) => {
  let feed = c.req.query("feed")
  if (!feed) {
    return c.render(<></>)
  }
  let url = URL.parse(feed)
  if (!url || !["http:", "https:"].includes(url.protocol)) {
    return c.text("Invalid feed URL", 400)
  }
  return c.json(await _loadFeed(url))
})

async function _loadFeed(url: URL) {
  return _parseFeedOrThrow(await _fetchFeed(url)).feed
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
    return parseFeed(content)
  } catch (error: unknown) {
    let feedErrors = [DetectError, MalformedError, ParseError]
    if (feedErrors.some((type) => error instanceof type)) {
      throw new HTTPException(502, {message: "Failed to parse feed", cause: error})
    }
    throw error
  }
}

export default app

import {DetectError, MalformedError, ParseError, parseFeed} from "feedsmith"
import {Hono} from "hono"
import {HTTPException} from "hono/http-exception"
import {jsxRenderer} from "hono/jsx-renderer"

import {Layout} from "@/components/Layout"
