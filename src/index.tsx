let app = new Hono()
app.use(jsxRenderer(Layout))
app.get("/", async (c) => {
  let feed = c.req.query("feed")
  if (feed) {
    let url = URL.parse(feed)
    if (!url || !["http:", "https:"].includes(url.protocol)) {
      return c.text("Invalid feed URL", 400)
    }
    let response = await fetch(url.href)
    if (!response.ok) {
      return c.text("Failed to fetch feed", 502)
    }
    let content = await response.text()
    try {
      parseFeed(content)
    } catch (error: unknown) {
      let feedErrors = [DetectError, MalformedError, ParseError]
      if (feedErrors.some((type) => error instanceof type)) {
        return c.text("Failed to parse feed", 502)
      }
      throw error
    }
  }
  return c.render(
    <>
      <h1>rss.aspiz.uk</h1>
      <form method="get" action="/">
        <label>
          Feed URL <input type="url" name="feed" value={feed} required />
        </label>
        <button type="submit">Set feed</button>
      </form>
    </>,
  )
})
export default app

import {DetectError, MalformedError, ParseError, parseFeed} from "feedsmith"
import {Hono} from "hono"
import {jsxRenderer} from "hono/jsx-renderer"

import {Layout} from "@/components/Layout"
