import { randomBytes } from 'node:crypto'
import { getPool } from '../server/database.js'
import { hashPassword } from '../server/security.js'

const members = [
  ['vira', 'Vira'],
  ['aqmal', 'Aqmal'],
  ['nabila', 'Nabila'],
  ['rizqi', 'Rizqi'],
  ['ganda-syahertian', 'Ganda Syahertian'],
  ['nina', 'Nina'],
  ['rizal', 'Rizal'],
  ['cheppy-yovembra', 'Cheppy Yovembra'],
  ['yunita', 'Yunita'],
  ['fatich', 'Fatich'],
  ['widadri', 'Widadri'],
  ['arif-ramadhan', 'Arif Ramadhan'],
  ['indah', 'Indah'],
  ['sharen', 'Sharen'],
  ['aditya', 'Aditya'],
  ['avi', 'Avi'],
  ['femmy', 'Femmy'],
  ['irnando', 'Irnando'],
  ['nafizah', 'Nafizah'],
  ['amanda', 'Amanda'],
  ['dewi', 'Dewi'],
  ['priska', 'Priska'],
  ['ibnu', 'Ibnu']
]

const pool = getPool()
const created = []
const skipped = []

try {
  for (const [id, displayName] of members) {
    const password = randomBytes(24).toString('base64url')
    const passwordHash = await hashPassword(password)
    const result = await pool.query(
      `INSERT INTO report_users (id, display_name, role, password_hash)
       VALUES ($1, $2, 'member', $3)
       ON CONFLICT (id) DO NOTHING
       RETURNING id`,
      [id, displayName, passwordHash]
    )
    if (result.rowCount) created.push({ id, password })
    else skipped.push(id)
  }
} finally {
  await pool.end()
}

if (created.length) {
  console.log('Akun baru dibuat. Password tampil satu kali; simpan dengan aman.\n')
  console.log('ID\tPASSWORD')
  for (const account of created) console.log(`${account.id}\t${account.password}`)
} else {
  console.log('Tidak ada akun baru. Semua ID sudah ada; password lama tidak dapat ditampilkan ulang.')
}
if (skipped.length) console.log(`\nID dilewati karena sudah ada: ${skipped.join(', ')}`)
