export function Feed({data, url}: {data: AnyFeed["feed"]; url: string}) {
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

import type {AnyFeed} from "feedsmith"

import {FeedEntry} from "@/components/FeedEntry"
import {Layout} from "@/components/Layout"
