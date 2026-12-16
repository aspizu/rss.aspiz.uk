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
  let content = await _fetchFeed(url)
  return c.render(<Feed content={content} url={feed} />)
})

async function _fetchFeed(url: URL) {
  let response = await fetch(url.href)
  if (!response.ok) {
    throw new HTTPException(502, {message: "Failed to fetch feed"})
  }
  return response.text()
}

export default app

import {Hono} from "hono"
import {HTTPException} from "hono/http-exception"
import {jsxRenderer} from "hono/jsx-renderer"

import {Feed} from "@/components/Feed"
import {Homepage} from "@/components/Homepage"
import {Layout} from "@/components/Layout"
