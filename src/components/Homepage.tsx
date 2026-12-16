export function Homepage() {
  return (
    <pre>
      <code>{`Usage: https://rss.aspiz.uk/?feed=URL[;URL...][&since=Nd]

Arguments:
  URL    HTTP or HTTPS URL of an RSS, Atom, or JSON feed.
         Separate multiple URLs with semicolons and no spaces.
  Nd     Show entries from the last N days (minimum 1d, default 30d).

Examples:
  https://rss.aspiz.uk/?feed=https://example.com/rss.xml&since=7d
  https://rss.aspiz.uk/?feed=https://example.com/rss.xml;https://example.org/atom.xml`}</code>
    </pre>
  )
}
