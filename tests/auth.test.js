import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { newDb } from 'pg-mem'
import { hashPassword } from '../server/security.js'
import { createSessionHandler } from '../api/session.js'
import { createReportHandler } from '../api/report.js'

const origin = 'https://wrapped.example'
function request(path, options = {}) { return new Request(`${origin}${path}`, options) }

test('server sessions isolate reports and reject forged access', async () => {
  const memory = newDb()
  const { Pool } = memory.adapters.createPg()
  const pool = new Pool()
  await pool.query(await readFile(new URL('../server/schema.sql', import.meta.url), 'utf8'))
  const first = 'arka-001', second = 'anggota-002'
  const password = 'a private test password'
  const hash = await hashPassword(password)
  await pool.query('INSERT INTO report_users (id,display_name,role,password_hash) VALUES ($1,$2,$3,$4)', [first,'One','engineer',hash])
  await pool.query('INSERT INTO report_users (id,display_name,role,password_hash) VALUES ($1,$2,$3,$4)', [second,'Two','designer',hash])
  await pool.query('INSERT INTO private_reports (owner_id,payload) VALUES ($1,$2)', [first, JSON.stringify({ title: 'first private report' })])
  await pool.query('INSERT INTO private_reports (owner_id,payload) VALUES ($1,$2)', [second, JSON.stringify({ title: 'second private report' })])
  const session = createSessionHandler(pool)
  const report = createReportHandler(pool)
  assert.equal((await report(request('/api/report'))).status, 401)
  const oversized = await session(request('/api/session', { method:'POST', headers:{origin,'content-type':'application/json','content-length':'3000'},body:JSON.stringify({ id:first,password:'x'.repeat(3000) }) }))
  assert.equal(oversized.status, 413)
  assert.equal((await session(request('/api/session', { method: 'POST', headers: { origin:'https://attacker.test','content-type':'application/json' }, body: JSON.stringify({id:first,password}) }))).status, 403)
  assert.equal((await session(request('/api/session', { method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({id:first,password:'wrong password'}) }))).status, 401)
  const login = await session(request('/api/session', { method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({id:first,password}) }))
  assert.equal(login.status, 200)
  const cookie = login.headers.get('set-cookie')
  assert.match(cookie, /HttpOnly/)
  assert.match(cookie, /Secure/)
  assert.match(cookie, /SameSite=Strict/)
  const current = await session(request('/api/session', { headers:{cookie} }))
  const currentUser = (await current.json()).user
  assert.equal(currentUser.displayName, 'One')
  assert.equal(Object.hasOwn(currentUser, 'id'), false)
  assert.equal(Object.hasOwn(currentUser, 'email'), false)
  const own = await report(request(`/api/report?userId=${second}`, { headers:{ cookie } }))
  assert.deepEqual((await own.json()).report, { title:'first private report' })
  const logout = await session(request('/api/session', { method:'DELETE',headers:{origin,cookie} }))
  assert.equal(logout.status, 200)
  assert.equal((await report(request('/api/report', { headers:{cookie} }))).status, 401)
  await pool.end()
})
