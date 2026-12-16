let app = new Hono()
app.use(jsxRenderer(Layout))
app.get("/", (c) => c.render(<h1>rss.aspiz.uk</h1>))
export default app

import {Hono} from "hono"
import {jsxRenderer} from "hono/jsx-renderer"

import {Layout} from "@/components/Layout"
