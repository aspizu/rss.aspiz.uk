export function FeedEntry({
  title,
  link,
  author,
  date: published,
}: {
  title: string
  link?: string
  author?: string
  date?: Date
}) {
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
      <a class="feed-entry__title" href={link}>
        {title}
      </a>
      <div class="feed-entry__details">
        {author && <span class="feed-entry__author">by {author}</span>} {timestamp}
      </div>
    </div>
  )
}

import * as datefns from "date-fns"
