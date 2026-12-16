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
  let data = await _loadFeed(url)
  let title = (typeof data.title === "string" ? data.title : data.title?.value) ?? feed
  let atom = "atom" in data ? data.atom : undefined
  let links = "links" in data ? data.links : atom?.links
  let href = links?.find((link) => link.rel === "self")?.href
  let self = href ? URL.parse(href, url) : null
  let description = "description" in data ? data.description : undefined
  let subtitle = "subtitle" in data ? data.subtitle?.value : description
  return c.render(
    <Layout title={title}>
      <Feed
        title={title}
        subtitle={subtitle}
        href={
          self && ["http:", "https:"].includes(self.protocol) ? self.href : undefined
        }
      />
    </Layout>,
  )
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

import {Feed} from "@/components/Feed"
import {Homepage} from "@/components/Homepage"
import {Layout} from "@/components/Layout"
