import { randomUUID } from 'node:crypto'
import { createInterface } from 'node:readline/promises'
import { getPool } from '../server/database.js'
import { hashPassword } from '../server/security.js'

if (!process.stdin.isTTY || !process.stdout.isTTY) throw new Error('Use an interactive terminal so the password is not saved in shell history.')
const rl = createInterface({ input: process.stdin, output: process.stdout })
const email = (await rl.question('Email: ')).trim().toLowerCase()
const displayName = (await rl.question('Nama: ')).trim()
const role = (await rl.question('Role (designer/researcher/illustrator/engineer): ')).trim().toLowerCase()
rl.close()
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || !displayName || displayName.length > 120 || !['designer','researcher','illustrator','engineer'].includes(role)) throw new Error('Invalid email, name or role.')
function readPassword() {
  return new Promise((resolve, reject) => {
    let value = ''
    process.stdout.write('Password (minimal 15 karakter; tidak ditampilkan): ')
    process.stdin.setRawMode(true)
    process.stdin.resume()
    process.stdin.setEncoding('utf8')
    function finish(error) {
      process.stdin.setRawMode(false)
      process.stdin.pause()
      process.stdin.off('data', onData)
      process.stdout.write('\n')
      if (error) reject(error); else resolve(value)
    }
    function onData(chunk) {
      for (const char of chunk) {
        if (char === '\u0003') return finish(new Error('Cancelled'))
        if (char === '\r' || char === '\n') return finish()
        if (char === '\u007f' || char === '\b') value = value.slice(0, -1)
        else if (char >= ' ') value += char
      }
    }
    process.stdin.on('data', onData)
  })
}
const password = await readPassword()
const passwordHash = await hashPassword(password)
const pool = getPool()
try {
  await pool.query('INSERT INTO report_users (id, email, display_name, role, password_hash) VALUES ($1, $2, $3, $4, $5)', [randomUUID(), email, displayName, role, passwordHash])
  console.log('Account created.')
} finally { await pool.end() }
