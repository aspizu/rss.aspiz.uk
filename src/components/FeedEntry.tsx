function EntryTitle({title, link}: Pick<FeedItem, "title" | "link">) {
  if (!link) {
    return <span class="feed-entry__title">{title}</span>
  }
  let favicon = null
  if (link.hostname) {
    favicon = (
      <img
        class="feed-entry__favicon"
        src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(link.hostname)}&sz=32`}
        alt=""
        width="16"
        height="16"
        loading="lazy"
        referrerpolicy="no-referrer"
      />
    )
  }
  return (
    <a class="feed-entry__title" href={link.href}>
      {favicon}
      {title}
    </a>
  )
}

export function FeedEntry({title, link, author, date}: FeedItem) {
  return (
    <div class="feed-entry">
      <EntryTitle title={title} link={link} />{" "}
      {link?.hostname && <span class="feed-entry__hostname">— {link.hostname}</span>}
      <div class="feed-entry__details">
        {author && <span class="feed-entry__author">by {author} </span>}
        <time datetime={date.toISOString()}>
          {datefns.isAfter(date, datefns.subHours(Date.now(), 24))
            ? "today"
            : `${datefns.formatDistanceToNow(date)} ago`}
        </time>
      </div>
    </div>
  )
}

import * as datefns from "date-fns"

import type {FeedItem} from "@/feed"
