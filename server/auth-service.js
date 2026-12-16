import { digest, newSessionToken, verifyPassword } from './security.js'

const SESSION_MS = 8 * 60 * 60 * 1000
const WINDOW_MS = 15 * 60 * 1000
const MAX_ATTEMPTS = 8

export function createAuthService(pool) {
  async function throttle(key, now, limit) {
    const result = await pool.query(`INSERT INTO report_login_attempts (key, attempts, reset_at) VALUES ($1, 1, $3)
      ON CONFLICT (key) DO UPDATE SET attempts = CASE WHEN report_login_attempts.reset_at <= $2 THEN 1 ELSE report_login_attempts.attempts + 1 END,
      reset_at = CASE WHEN report_login_attempts.reset_at <= $2 THEN $3 ELSE report_login_attempts.reset_at END RETURNING attempts`, [key, now, new Date(now.getTime() + WINDOW_MS)])
    return result.rows[0].attempts <= limit
  }
  return {
    async login(email, password, ip) {
      const normalized = typeof email === 'string' ? email.trim().toLowerCase() : ''
      if (!normalized || normalized.length > 254 || typeof password !== 'string' || Buffer.byteLength(password, 'utf8') > 256) return null
      const now = new Date()
      const accountKey = digest(`account:${normalized}`)
      const ipKey = digest(`ip:${ip || 'unknown'}`)
      const allowedAccount = await throttle(accountKey, now, MAX_ATTEMPTS)
      const allowedIp = await throttle(ipKey, now, 80)
      if (!allowedAccount || !allowedIp) return null
      const result = await pool.query('SELECT id, email, display_name, role, password_hash, disabled FROM report_users WHERE email = $1', [normalized])
      const user = result.rows[0]
      const valid = await verifyPassword(password, user && user.password_hash)
      if (!valid || !user || user.disabled) return null
      const token = newSessionToken()
      await pool.query('INSERT INTO report_sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)', [digest(token), user.id, new Date(now.getTime() + SESSION_MS)])
      await pool.query('DELETE FROM report_login_attempts WHERE key = $1', [accountKey])
      return { token, user: { id: user.id, email: user.email, displayName: user.display_name, role: user.role } }
    },
    async session(token) {
      if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(token)) return null
      const result = await pool.query(`SELECT u.id, u.email, u.display_name, u.role FROM report_sessions s JOIN report_users u ON u.id = s.user_id
        WHERE s.token_hash = $1 AND s.expires_at > $2 AND u.disabled = false`, [digest(token), new Date()])
      const user = result.rows[0]
      return user ? { id: user.id, email: user.email, displayName: user.display_name, role: user.role } : null
    },
    async logout(token) {
      if (typeof token === 'string' && /^[A-Za-z0-9_-]{43}$/.test(token)) await pool.query('DELETE FROM report_sessions WHERE token_hash = $1', [digest(token)])
    },
    async reportFor(user) {
      const result = await pool.query('SELECT payload FROM private_reports WHERE owner_id = $1', [user.id])
      return result.rows.length ? result.rows[0].payload : null
    }
  }
}
