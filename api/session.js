import { getPool } from '../server/database.js'
import { createAuthService } from '../server/auth-service.js'
import { json, tokenFrom, sameOrigin, sessionCookie, clearCookie } from '../server/http.js'

async function readJson(request, limit = 2048) {
  const reader = request.body?.getReader()
  if (!reader) throw new Error('Invalid request body')
  const chunks = []
  let size = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > limit) {
      await reader.cancel()
      throw new RangeError('Request body too large')
    }
    chunks.push(value)
  }
  const bytes = new Uint8Array(size)
  let offset = 0
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength }
  return JSON.parse(new TextDecoder().decode(bytes))
}

const publicUser = user => ({ displayName: user.displayName, role: user.role })

export function createSessionHandler(pool) {
  const service = createAuthService(pool)
  return async request => {
    try {
      if (request.method === 'GET') {
        const user = await service.session(tokenFrom(request))
        return user ? json({ user: publicUser(user) }) : json({ error: 'Unauthorized' }, 401)
      }
      if (request.method === 'POST') {
        if (!sameOrigin(request)) return json({ error: 'Invalid request' }, 403)
        if (!/^application\/json(?:;|$)/i.test(request.headers.get('content-type') || '')) return json({ error: 'Invalid request' }, 400)
        if (Number(request.headers.get('content-length') || 0) > 2048) return json({ error: 'Invalid request' }, 413)
        let input
        try { input = await readJson(request) } catch (error) {
          return json({ error: 'Invalid request' }, error instanceof RangeError ? 413 : 400)
        }
        if (!input || typeof input !== 'object') return json({ error: 'Invalid request' }, 400)
        // Vercel appends the edge-observed address to this header. Use its last
        // entry so a client cannot evade the rate limit by spoofing the first.
        const forwarded = (request.headers.get('x-forwarded-for') || '').split(',').map(value => value.trim()).filter(Boolean)
        const ip = (forwarded.at(-1) || 'unknown').slice(0, 64)
        const result = await service.login(input.email, input.password, ip)
        return result ? json({ user: publicUser(result.user) }, 200, { 'Set-Cookie': sessionCookie(result.token) }) : json({ error: 'Email atau password tidak sesuai.' }, 401)
      }
      if (request.method === 'DELETE') {
        if (!sameOrigin(request)) return json({ error: 'Invalid request' }, 403)
        await service.logout(tokenFrom(request))
        return json({ ok: true }, 200, { 'Set-Cookie': clearCookie() })
      }
      return json({ error: 'Method not allowed' }, 405, { Allow: 'GET, POST, DELETE' })
    } catch {
      return json({ error: 'Layanan akses belum tersedia.' }, 503)
    }
  }
}
export default { async fetch(request) { try { return await createSessionHandler(getPool())(request) } catch { return json({ error: 'Layanan akses belum tersedia.' }, 503) } } }
