export function Layout({title, children}: PropsWithChildren<{title: string}>) {
  return (
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="stylesheet" href="/style.css" />
      </head>
      <body>
        <main>{children}</main>
        <script type="module" src="/script.js" />
      </body>
    </html>
  )
}

import type {PropsWithChildren} from "hono/jsx"
