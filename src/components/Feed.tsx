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

export function Feed({content, url}: {content: string; url: string}) {
  let data = _parseFeedOrThrow(content).feed
  let title = (typeof data.title === "string" ? data.title : data.title?.value) ?? url
  let description = "description" in data ? data.description : undefined
  let subtitle = "subtitle" in data ? data.subtitle?.value : description
  return (
    <Layout title={title}>
      <h2>{title}</h2>
      {subtitle && <p>{subtitle}</p>}
      <hr />
      {"entries" in data && data.entries?.map((entry) => <FeedEntry entry={entry} />)}
    </Layout>
  )
}

import {DetectError, MalformedError, ParseError, parseFeed} from "feedsmith"
import {HTTPException} from "hono/http-exception"

import {FeedEntry} from "@/components/FeedEntry"
import {Layout} from "@/components/Layout"
