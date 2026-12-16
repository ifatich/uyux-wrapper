const CACHE_TTL_MS = 60_000
const MAX_STALE_MS = 30 * 60_000

let cachedSnapshot = null
let refreshPromise = null

const teamScoreSpecs = [
  { id: 'collaboration', label: 'Kolaborasi & dukungan', match: /Seberapa baik kita berkolaborasi/i },
  { id: 'communication', label: 'Komunikasi tim', match: /Seberapa efektif kita berkomunikasi/i },
  { id: 'quality', label: 'Kualitas hasil kerja', match: /Bagaimana kamu menilai kualitas hasil kerja tim/i },
  { id: 'priorities', label: 'Tenggat & prioritas', match: /mengelola tenggat waktu dan menentukan prioritas/i },
  { id: 'problem-solving', label: 'Menghadapi tantangan', match: /menghadapi tantangan dan menemukan solusi/i },
  { id: 'creativity', label: 'Ide & kreativitas', match: /mengeksplorasi ide-ide baru/i }
]

const individualScoreSpecs = [
  { id: 'communication', label: 'Komunikasi & keterbukaan', match: /menyampaikan ide, terbuka dalam komunikasi/i },
  { id: 'collaboration', label: 'Kolaborasi & dukungan', match: /solid mereka bekerja sama/i },
  { id: 'initiative', label: 'Inisiatif & tanggung jawab', match: /inisiatif dan rasa tanggung jawab/i },
  { id: 'problem-solving', label: 'Pemecahan masalah', match: /mencari solusi saat menghadapi masalah/i },
  { id: 'adaptability', label: 'Adaptasi terhadap perubahan', match: /beradaptasi dengan perubahan situasi/i },
  { id: 'reliability', label: 'Komitmen & keandalan', match: /memenuhi komitmen dan menjadi teammate/i }
]

const teamTextSpecs = [
  { id: 'team-achievement', label: 'Pencapaian terbesar tim', match: /Apa Pencapaian Terbesar Kita/i },
  { id: 'team-growth', label: 'Yang bisa ditingkatkan', match: /Apa yang Bisa Kita Tingkatkan ke Depannya/i },
  { id: 'team-memory', label: 'Kenangan terbaik bersama', match: /Apa Kenangan Terbaik Kita Bersama/i },
  { id: 'team-word', label: 'Satu kata untuk tim', match: /Satu Kata untuk Menggambarkan Tim Kita/i },
  { id: 'team-message', label: 'Pesan untuk tim', match: /Pesan untuk Tim Kita/i }
]

const individualTextSpecs = [
  { id: 'best-contribution', label: 'Hal terbaik yang dilakukan', match: /Apa hal terbaik yang dilakukan teammate/i },
  { id: 'growth-opportunities', label: 'Ruang untuk bertumbuh', match: /Apa hal-hal yang masih bisa ditingkatkan/i },
  { id: 'standout-strength', label: 'Kekuatan yang menonjol', match: /Apa kekuatan atau karakter paling menonjol/i },
  { id: 'personal-message', label: 'Pesan personal dari rekan', match: /Apa pesan atau apresiasi yang ingin kamu sampaikan/i },
  { id: 'standout-moment', label: 'Hal yang membuatnya menonjol', match: /Apa Sih yang Bikin Dia Stand Out/i }
]

const confirmedAliases = {
  ailin: 'widadri', nando: 'irnando', adit: 'aditya', maya: 'priska', reni: 'dewi',
  ganda: 'ganda-syahertian', cheppy: 'cheppy-yovembra', arif: 'arif-ramadhan'
}

const normalize = value => String(value || '')
  .normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '')

function parseCsv(text) {
  const rows = []
  let row = []
  let value = ''
  let quoted = false
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index]
    if (quoted) {
      if (char === '"' && text[index + 1] === '"') { value += '"'; index += 1 }
      else if (char === '"') quoted = false
      else value += char
    } else if (char === '"' && value === '') quoted = true
    else if (char === ',') { row.push(value); value = '' }
    else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[index + 1] === '\n') index += 1
      row.push(value); value = ''
      if (row.some(cell => cell !== '')) rows.push(row)
      row = []
    } else value += char
  }
  if (value !== '' || row.length) {
    row.push(value)
    if (row.some(cell => cell !== '')) rows.push(row)
  }
  if (!rows.length) return { headers: [], records: [] }
  const headers = rows[0].map((header, index) => (index === 0 ? header.replace(/^\uFEFF/, '') : header).trim())
  const records = rows.slice(1).map(cells => Object.fromEntries(headers.map((header, index) => [header, cells[index] || ''])))
  return { headers, records }
}

function findHeader(headers, matcher) {
  return headers.find(header => matcher.test(header)) || null
}

function valueOf(record, header) { return header ? String(record[header] || '').trim() : '' }

function questionColumns(headers, specs) {
  return specs.map(spec => ({ ...spec, column: findHeader(headers, spec.match) })).filter(spec => spec.column)
}

function scoreList(records, specs) {
  return specs.map(spec => {
    const values = records.map(record => Number(valueOf(record, spec.column))).filter(value => Number.isFinite(value) && value >= 1 && value <= 5)
    const average = values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null
    return { id: spec.id, label: spec.label, average: average === null ? null : Number(average.toFixed(2)), responses: values.length, scale: 5 }
  })
}

function averageOf(scores) {
  const values = scores.map(score => score.average).filter(Number.isFinite)
  return values.length ? Number((values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(2)) : null
}

function responseItems(records, column) {
  if (!column) return []
  return records.map(record => valueOf(record, column)).filter(Boolean).map((text, index) => ({ number: index + 1, text }))
}

function responseSections(records, specs) {
  return specs.map(spec => ({ id: spec.id, title: spec.label, question: spec.column, kind: 'responses', items: responseItems(records, spec.column) }))
}

function extractDriveFiles(records, column, prefix) {
  if (!column) return []
  const files = []
  for (const record of records) {
    const urls = valueOf(record, column).match(/https?:\/\/[^\s,]+/g) || []
    for (const rawUrl of urls) {
      try {
        const parsed = new URL(rawUrl.replace(/[)\]}]+$/, ''))
        if (parsed.hostname !== 'drive.google.com' && !parsed.hostname.endsWith('.googleusercontent.com')) continue
        const fileId = parsed.searchParams.get('id') || parsed.pathname.match(/\/d\/([^/]+)/)?.[1]
        if (!fileId) continue
        const url = `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/view`
        files.push({ id: `${prefix}-${files.length + 1}`, label: `${prefix === 'team' ? 'Arsip tim' : 'Foto perjalanan'} ${files.length + 1}`, url, previewUrl: `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=w1200` })
      } catch { /* Ignore malformed upload links. */ }
    }
  }
  return files
}

function dynamicSections(headers, records, excluded, prefix) {
  return headers.filter(header => !excluded.has(header)).flatMap(header => {
    const items = responseItems(records, header)
    return items.length ? [{ id: `${prefix}-${normalize(header) || 'question'}`, title: header, question: header, kind: 'responses', items }] : []
  })
}

function latestTeamResponses(records, emailColumn, timestampColumn) {
  const latest = new Map()
  records.forEach((record, index) => {
    const emailKey = valueOf(record, emailColumn).toLowerCase() || `missing-${index}`
    const timestamp = Date.parse(valueOf(record, timestampColumn)) || 0
    const previous = latest.get(emailKey)
    if (!previous || timestamp >= previous.timestamp) latest.set(emailKey, { record, timestamp })
  })
  return [...latest.values()].map(entry => entry.record)
}

function targetIdFor(name, usersByName) {
  const key = normalize(name)
  const mappedId = confirmedAliases[key] || key
  return usersByName.get(mappedId) || usersByName.get(key) || null
}

function buildSnapshot(teamSheet, individualSheet, users) {
  const teamHeaders = teamSheet.headers
  const individualHeaders = individualSheet.headers
  const teamEmailColumn = findHeader(teamHeaders, /^Email Address$/i)
  const teamTimestampColumn = findHeader(teamHeaders, /^Timestamp$/i)
  const teamNameColumn = findHeader(teamHeaders, /Siapa Namamu/i)
  const targetColumn = findHeader(individualHeaders, /Siapa yang Mau Kamu Nilai/i)
  const individualEmailColumn = findHeader(individualHeaders, /^Email Address$/i)
  const individualTimestampColumn = findHeader(individualHeaders, /^Timestamp$/i)
  const teamRows = latestTeamResponses(teamSheet.records, teamEmailColumn, teamTimestampColumn)
  const teamScoreColumns = questionColumns(teamHeaders, teamScoreSpecs)
  const teamScores = scoreList(teamRows, teamScoreColumns)
  const teamText = questionColumns(teamHeaders, teamTextSpecs)
  const teamPhotoColumn = findHeader(teamHeaders, /Bagikan foto atau video/i)
  const teamKnown = new Set([teamEmailColumn, teamTimestampColumn, teamNameColumn, teamPhotoColumn,
    ...teamScoreColumns.map(spec => spec.column), ...teamText.map(spec => spec.column)].filter(Boolean))
  const teamSections = responseSections(teamRows, teamText)
  const teamPhotos = extractDriveFiles(teamRows, teamPhotoColumn, 'team')
  if (teamPhotos.length) teamSections.push({ id: 'team-photo-archive', title: 'Arsip foto & video tim', question: teamPhotoColumn, kind: 'photos', items: teamPhotos })
  teamSections.push(...dynamicSections(teamHeaders, teamRows, teamKnown, 'team-extra'))
  const team = { submittedResponses: teamSheet.records.length, respondentCount: teamRows.length, average: averageOf(teamScores), scores: teamScores, sections: teamSections }

  const usersByName = new Map()
  for (const user of users) {
    usersByName.set(normalize(user.id), user.id)
    usersByName.set(normalize(user.display_name), user.id)
  }
  const byUser = new Map()
  const unmatched = new Map()
  for (const record of individualSheet.records) {
    const targetName = valueOf(record, targetColumn)
    if (!targetName) continue
    const ownerId = targetIdFor(targetName, usersByName)
    const targetMap = ownerId ? byUser : unmatched
    const key = ownerId || normalize(targetName)
    if (!targetMap.has(key)) targetMap.set(key, { targetName, records: [] })
    targetMap.get(key).records.push(record)
  }

  const individualScores = questionColumns(individualHeaders, individualScoreSpecs)
  const individualText = questionColumns(individualHeaders, individualTextSpecs)
  const individualPhotoColumn = findHeader(individualHeaders, /Upload it here/i)
  const individualKnown = new Set([individualTimestampColumn, individualEmailColumn, targetColumn, individualPhotoColumn,
    findHeader(individualHeaders, /Sebelum mulai, yuk sepakati/i),
    ...individualScores.map(spec => spec.column), ...individualText.map(spec => spec.column)].filter(Boolean))
  const makePersonal = (targetName, records, user = null) => {
    const scores = scoreList(records, individualScores)
    const sections = responseSections(records, individualText)
    const photos = extractDriveFiles(records, individualPhotoColumn, `person-${normalize(targetName) || 'member'}`)
    if (photos.length) sections.push({ id: 'personal-photo-archive', title: 'Arsip foto bersama', question: individualPhotoColumn, kind: 'photos', items: photos })
    sections.push(...dynamicSections(individualHeaders, records, individualKnown, `personal-extra-${normalize(targetName) || 'member'}`))
    return { targetName, responseCount: records.length, average: averageOf(scores), scores, sections, photos, profilePhoto: photos[0]?.previewUrl || null, role: user?.role || null }
  }

  const reports = users.map(user => {
    const target = byUser.get(user.id)
    return { ownerId: user.id, payload: {
      year: 2026,
      profile: { displayName: user.display_name, role: user.role },
      team,
      personal: makePersonal(target?.targetName || user.display_name, target?.records || [], user),
      source: { type: 'google-sheets', fetchedAt: new Date().toISOString() }
    } }
  })
  return { reports, unmatchedCount: unmatched.size }
}

async function fetchSheetRecords(sheetName, envPrefix) {
  const id = process.env[`${envPrefix}_SHEET_ID`]
  const gid = process.env[`${envPrefix}_SHEET_GID`]
  if (!id || !gid) throw new Error(`Missing ${envPrefix} sheet configuration`)
  const url = new URL(`https://docs.google.com/spreadsheets/d/${encodeURIComponent(id)}/export`)
  url.searchParams.set('format', 'csv')
  url.searchParams.set('gid', gid)
  const response = await fetch(url, { headers: { Accept: 'text/csv' }, signal: AbortSignal.timeout(10_000) })
  if (!response.ok) throw new Error(`${sheetName} sheet returned ${response.status}`)
  const text = await response.text()
  if (text.length > 8_000_000 || text.trimStart().startsWith('<')) throw new Error(`${sheetName} sheet is not available as CSV`)
  return parseCsv(text)
}

async function loadSnapshot() {
  const [teamSheet, individualSheet] = await Promise.all([
    fetchSheetRecords('Team', 'REPORT_TEAM'),
    fetchSheetRecords('Individual', 'REPORT_INDIVIDUAL')
  ])
  if (!teamSheet.records.length || !individualSheet.records.length) throw new Error('Google Sheets source is empty')
  const { getPool } = await import('./database.js')
  const users = await getPool().query('SELECT id, display_name, role FROM report_users WHERE disabled = false ORDER BY id')
  return buildSnapshot(teamSheet, individualSheet, users.rows)
}

async function snapshotForRequest() {
  const now = Date.now()
  if (cachedSnapshot && now - cachedSnapshot.loadedAt < CACHE_TTL_MS) return cachedSnapshot.snapshot
  if (refreshPromise) return refreshPromise
  refreshPromise = loadSnapshot().then(snapshot => {
    cachedSnapshot = { snapshot, loadedAt: Date.now() }
    return snapshot
  }).catch(error => {
    if (cachedSnapshot && now - cachedSnapshot.loadedAt < MAX_STALE_MS) return cachedSnapshot.snapshot
    throw error
  }).finally(() => { refreshPromise = null })
  return refreshPromise
}

export async function reportForMember(user) {
  const snapshot = await snapshotForRequest()
  return snapshot.reports.find(report => report.ownerId === user.id)?.payload || null
}
