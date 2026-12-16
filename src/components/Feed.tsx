export function Feed({
  title,
  subtitle,
  href,
}: {
  title: string
  subtitle?: string
  href?: string
}) {
  return (
    <>
      <h1>{href ? <a href={href}>{title}</a> : title}</h1>
      {subtitle && <h2>{subtitle}</h2>}
    </>
  )
}
