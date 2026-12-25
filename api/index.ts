import { handle } from 'hono/vercel'
import app from './server.bundle.js'

export default handle(app)
