import { getPool } from '../server/database.js'
import { createAuthService } from '../server/auth-service.js'
import { json, tokenFrom } from '../server/http.js'
import { reportForMember } from '../server/sheets-report.js'

export function createReportHandler(pool, loadReport = reportForMember) {
  const service = createAuthService(pool)
  return async request => {
    if (request.method !== 'GET') return json({ error: 'Method not allowed' }, 405, { Allow: 'GET' })
    try {
      const user = await service.session(tokenFrom(request))
      if (!user) return json({ error: 'Unauthorized' }, 401)
      const report = await loadReport(user)
      return report === null ? json({ error: 'Rapor belum tersedia.' }, 404) : json({ report })
    } catch { return json({ error: 'Layanan rapor belum tersedia.' }, 503) }
  }
}
export default { async fetch(request) { try { return await createReportHandler(getPool())(request) } catch { return json({ error: 'Layanan rapor belum tersedia.' }, 503) } } }
