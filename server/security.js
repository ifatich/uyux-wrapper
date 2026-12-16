import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const scrypt = promisify(scryptCallback)
const SCRYPT_OPTIONS = { N: 131072, r: 8, p: 1, maxmem: 160 * 1024 * 1024 }
const DUMMY = `scrypt-v1$${'00'.repeat(16)}$${'00'.repeat(32)}`

export async function hashPassword(password) {
  if (typeof password !== 'string' || password.length < 15 || Buffer.byteLength(password, 'utf8') > 256) throw new Error('Password must be between 15 characters and 256 bytes')
  const salt = randomBytes(16)
  const key = await scrypt(password, salt, 32, SCRYPT_OPTIONS)
  return `scrypt-v1$${salt.toString('hex')}$${key.toString('hex')}`
}

export async function verifyPassword(password, stored) {
  const candidate = typeof stored === 'string' && /^scrypt-v1\$[0-9a-f]{32}\$[0-9a-f]{64}$/.test(stored) ? stored : DUMMY
  const [, salt, expected] = candidate.split('$')
  const key = await scrypt(password, Buffer.from(salt, 'hex'), 32, SCRYPT_OPTIONS)
  return timingSafeEqual(key, Buffer.from(expected, 'hex')) && candidate === stored
}
export const digest = value => createHash('sha256').update(value).digest('hex')
export const newSessionToken = () => randomBytes(32).toString('base64url')
