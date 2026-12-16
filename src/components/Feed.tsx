function Feed({content, url}: {content: string; url: string}) {
  let data = _parseFeedOrThrow(content).feed
  let title = (typeof data.title === "string" ? data.title : data.title?.value) ?? url
  let description = "description" in data ? data.description : undefined
  let subtitle = "subtitle" in data ? data.subtitle?.value : description
  let atom = "atom" in data ? data.atom : undefined
  let links = "links" in data ? data.links : atom?.links
  let href = links?.find((link) => link.rel === "self")?.href
  let self = href ? URL.parse(href, url) : null
  let link = self && ["http:", "https:"].includes(self.protocol) ? self.href : undefined
  return (
    <Layout title={title}>
      <h1>{link ? <a href={link}>{title}</a> : title}</h1>
      {subtitle && <h2>{subtitle}</h2>}
    </Layout>
  )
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

export {Feed}

import {DetectError, MalformedError, ParseError, parseFeed} from "feedsmith"
import {HTTPException} from "hono/http-exception"

import {Layout} from "@/components/Layout"
