let app = new Hono()
app.use(
  jsxRenderer(({children}) => (
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>rss.aspiz.uk</title>
      </head>
      <body>
        <main>{children}</main>
      </body>
    </html>
  )),
)
app.get("/", (c) => c.render(<h1>rss.aspiz.uk</h1>))
export default app

import {Hono} from "hono"
import {jsxRenderer} from "hono/jsx-renderer"
