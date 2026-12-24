// Requests to the staff-only API. The session is an HttpOnly cookie the browser sends by itself.

export const SIGNED_OUT_EVENT = 'iotberg:signed-out'

export async function adminRequest(url, { method = 'GET', body } = {}) {
  const response = await fetch(url, {
    method,
    cache: 'no-store',
    ...(body && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  })
  const data = await response.json().catch(() => null)
  if (response.status === 401 && url !== '/api/session') window.dispatchEvent(new Event(SIGNED_OUT_EVENT))
  if (!response.ok || !data) throw new Error(data?.error || 'The server did not answer. Try again.')
  return data
}

export const registryAction = (body) => adminRequest('/api/registry', { method: 'POST', body })
