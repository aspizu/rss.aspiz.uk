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
  let hostname = link && URL.parse(link)?.hostname
  let favicon = null
  if (hostname) {
    favicon = (
      <img
        class="feed-entry__favicon"
        src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}&sz=32`}
        alt=""
        width="16"
        height="16"
        loading="lazy"
        referrerpolicy="no-referrer"
      />
    )
  }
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
        {favicon}
        {title}
      </a>{" "}
      {hostname && <span class="feed-entry__hostname">— {hostname}</span>}
      <div class="feed-entry__details">
        {author && <span class="feed-entry__author">by {author}</span>} {timestamp}{" "}
      </div>
    </div>
  )
}

import * as datefns from "date-fns"
