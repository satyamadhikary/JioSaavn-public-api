import app from '../dist/server.js'

// Vercel passes a web `Request` only to an object with a `fetch` method; a bare default function gets Node's (req, res).
export default { fetch: (req: Request) => app.fetch(req) }
