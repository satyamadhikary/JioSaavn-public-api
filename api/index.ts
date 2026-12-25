import { handle } from 'hono/vercel'
import app from '../dist/server'

export default handle(app)
