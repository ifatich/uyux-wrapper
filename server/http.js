export const COOKIE_NAME = '__Host-wrapped_session'
export const json = (body, status = 200, headers = {}) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers } })
export function tokenFrom(request) {
  const cookies = (request.headers.get('cookie') || '').split(';')
  const item = cookies.map(value => value.trim()).find(value => value.startsWith(`${COOKIE_NAME}=`))
  return item ? item.slice(COOKIE_NAME.length + 1) : ''
}
export function sameOrigin(request) {
  const origin = request.headers.get('origin')
  try { return Boolean(origin && new URL(origin).origin === new URL(request.url).origin) } catch { return false }
}
export const sessionCookie = token => `${COOKIE_NAME}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800`
export const clearCookie = () => `${COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`
