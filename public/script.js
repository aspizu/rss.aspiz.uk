/** @typedef {{url: string, title: string, author?: string, published?: string}} Item */
/** @typedef {{starred: Item[]}} State */

/** @param {unknown} value
 * @returns {Item[]}
 */
function _readItem(value) {
  if (typeof value === "string") {
    return [{url: value, title: value}]
  }
  if (!value || typeof value !== "object") {
    return []
  }
  if (!("url" in value) || typeof value.url !== "string") {
    return []
  }
  return [
    {
      url: value.url,
      title:
        "title" in value && typeof value.title === "string" ? value.title : value.url,
      author:
        "author" in value && typeof value.author === "string"
          ? value.author
          : undefined,
      published:
        "published" in value && typeof value.published === "string"
          ? value.published
          : undefined,
    },
  ]
}

/** @returns {State} */
function _getState() {
  /** @type {unknown} */
  let state = JSON.parse(localStorage.getItem("state") || "{}")
  if (!state || typeof state !== "object") {
    return {starred: []}
  }
  let starred =
    "starred" in state && Array.isArray(state.starred)
      ? state.starred.flatMap(_readItem)
      : []
  return {...state, starred}
}

/** @param {State} state */
function _setState(state) {
  localStorage.setItem("state", JSON.stringify(state))
}

let relativeTime = new Intl.RelativeTimeFormat("en")

/** @param {number} published */
function _formatDistanceToNow(published) {
  let minutes = Math.round((Date.now() - published) / 60000)
  if (minutes < 1) {
    return "less than a minute ago"
  }
  if (minutes < 45) {
    return relativeTime.format(-minutes, "minute")
  }
  if (minutes < 1440) {
    return relativeTime.format(-Math.round(minutes / 60), "hour")
  }
  let days = minutes / 1440
  if (days < 30) {
    return relativeTime.format(-Math.round(days), "day")
  }
  if (days < 365) {
    return relativeTime.format(-Math.round(days / 30), "month")
  }
  return relativeTime.format(-Math.round(days / 365), "year")
}

/** @param {Item} item */
function _renderItem(item) {
  let url = URL.parse(item.url, document.baseURI)
  if (!url || !["https:", "http:"].includes(url.protocol)) return
  let entry = document.createElement("div")
  entry.className = "feed-entry"
  let link = document.createElement("a")
  link.className = "feed-entry__title"
  link.setAttribute("href", item.url)
  let favicon = document.createElement("img")
  favicon.className = "feed-entry__favicon"
  favicon.src = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(url.hostname)}&sz=32`
  favicon.width = favicon.height = 16
  favicon.alt = ""
  favicon.loading = "lazy"
  favicon.referrerPolicy = "no-referrer"
  link.append(favicon, item.title)
  let hostname = document.createElement("span")
  hostname.className = "feed-entry__hostname"
  hostname.textContent = `— ${url.hostname}`
  let details = document.createElement("div")
  details.className = "feed-entry__details"
  if (item.author) {
    let author = document.createElement("span")
    author.className = "feed-entry__author"
    author.textContent = item.author
    details.append(author, " ")
  }
  if (item.published && Number.isFinite(Date.parse(item.published))) {
    let time = document.createElement("time")
    time.className = "feed-entry__published"
    time.dateTime = item.published
    time.textContent = _formatDistanceToNow(Date.parse(item.published))
    details.append(time, " ")
  }
  entry.append(link, " ", hostname, details)
  return entry
}

let list = document.getElementById("starred")
let {starred} = _getState()
if (list) {
  for (let item of starred) {
    let entry = _renderItem(item)
    if (entry) {
      list.prepend(entry)
    }
  }
}

for (let entry of document.querySelectorAll(".feed-entry")) {
  let link = entry.querySelector(".feed-entry__title")
  let url = link?.getAttribute("href")
  let details = entry.querySelector(".feed-entry__details")
  if (!link || !url || !details) continue
  let starBtn = document.createElement("button")
  starBtn.className = "feed-entry__star"
  starBtn.setAttribute("aria-label", `Star ${link.textContent?.trim() || url}`)
  starBtn.setAttribute("aria-pressed", String(starred.some((item) => item.url === url)))
  starBtn.onclick = () => {
    let state = _getState()
    let index = state.starred.findIndex((item) => item.url === url)
    if (index === -1) {
      state.starred.push({
        url,
        title: link.textContent?.trim() || url,
        author: details.querySelector(".feed-entry__author")?.textContent ?? undefined,
        published: details.querySelector("time")?.dateTime,
      })
    } else {
      state.starred.splice(index, 1)
      if (list) {
        entry.remove()
      }
    }
    _setState(state)
    starBtn.setAttribute("aria-pressed", String(index === -1))
  }
  link.after(starBtn)
}
