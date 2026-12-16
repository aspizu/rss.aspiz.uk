function _parseDate(value?: string) {
  if (!value) return
  let date = new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : date
}

type Entry =
  | AtomFeed.Entry<string>
  | RssFeed.Item<string>
  | RdfFeed.Item<string>
  | JsonFeed.Item<string>

function _normalizeEntry(entry: Entry, feedUrl: URL) {
  let title = typeof entry.title === "string" ? entry.title : entry.title?.value
  let link =
    ("links" in entry ? entry.links?.[0]?.href : undefined) ??
    ("link" in entry ? entry.link : undefined) ??
    ("url" in entry ? entry.url : undefined)
  let author = "authors" in entry ? entry.authors?.[0]?.name : undefined
  if (!author?.trim()) {
    author = URL.parse(link ?? "", feedUrl)?.hostname || feedUrl.hostname
  }
  return {title: decodeHTML(title ?? ""), link, author, date: _entryDate(entry)}
}

function _entryDate(entry: Entry) {
  return (
    _parseDate("published" in entry ? entry.published : undefined) ??
    _parseDate("updated" in entry ? entry.updated : undefined) ??
    _parseDate("pubDate" in entry ? entry.pubDate : undefined) ??
    _parseDate("dc" in entry ? entry.dc?.dates?.[0] : undefined) ??
    _parseDate("date_published" in entry ? entry.date_published : undefined) ??
    _parseDate("date_modified" in entry ? entry.date_modified : undefined)
  )
}

function _normalizeEntries(feed: AnyFeed["feed"], feedUrl: URL) {
  let entries =
    ("entries" in feed ? feed.entries : undefined) ??
    ("items" in feed ? feed.items : undefined) ??
    []
  return entries.map((entry) => _normalizeEntry(entry, feedUrl))
}

export function parseAndNormalizeFeed(content: string, feedUrl: URL) {
  let feed
  try {
    feed = parseFeed(content).feed
  } catch (error: unknown) {
    let feedErrors = [DetectError, MalformedError, ParseError]
    if (feedErrors.some((type) => error instanceof type)) {
      throw new HTTPException(502, {message: "Failed to parse feed", cause: error})
    }
    throw error
  }
  let title = typeof feed.title === "string" ? feed.title : feed.title?.value
  let description
  if ("description" in feed) {
    description = feed.description
  } else if ("subtitle" in feed) {
    description = feed.subtitle?.value
  }
  return {title, description, entries: _normalizeEntries(feed, feedUrl)}
}

import {decodeHTML} from "entities"
import type {AnyFeed, AtomFeed, JsonFeed, RdfFeed, RssFeed} from "feedsmith"
import {DetectError, MalformedError, ParseError, parseFeed} from "feedsmith"
import {HTTPException} from "hono/http-exception"
