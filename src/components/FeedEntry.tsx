export function FeedEntry({entry}: {entry: AtomFeed.Entry<string>}) {
  let link = entry.links?.at(0)
  let author = entry.authors?.at(0)
  let published = entry.published ? new Date(entry.published) : null
  let timestamp = null
  if (published) {
    timestamp = (
      <time class="feed-entry__published" datetime={published.toISOString()}>
        {datefns.formatDistanceToNow(published)} ago
      </time>
    )
  }
  return (
    <div class="feed-entry">
      <a class="feed-entry__title" href={link?.href}>
        {decodeHTML(entry.title?.value ?? "")}
      </a>
      <div class="feed-entry__details">
        {author && <span class="feed-entry__author">by {author.name}</span>} {timestamp}
      </div>
    </div>
  )
}

import * as datefns from "date-fns"
import {decodeHTML} from "entities"
import type {AtomFeed} from "feedsmith"
