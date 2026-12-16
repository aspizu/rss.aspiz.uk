export function Homepage() {
  return (
    <pre>
      <code>{`Usage: https://rss.aspiz.uk/?feed=URL[;URL...]

Arguments:
  URL    HTTP or HTTPS URL of an RSS, Atom, or JSON feed.
         Separate multiple URLs with semicolons and no spaces.

Examples:
  https://rss.aspiz.uk/?feed=https://example.com/rss.xml
  https://rss.aspiz.uk/?feed=https://example.com/rss.xml;https://example.org/atom.xml`}</code>
    </pre>
  )
}
