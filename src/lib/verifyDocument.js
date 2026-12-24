// Decides what the public verify page may say about a document number.
//
// Only a fresh answer from the registry counts. Copies saved in the browser are
// never used, and anything that is not clearly approved is not called genuine.

const APPROVED = { receipt: ['verified'], letter: ['issued'] }
const TIMEOUT_MS = 15000

const normalize = (value) => String(value ?? '').replace(/\s+/g, '').toLowerCase()
const matches = (record, id, ...keys) => keys.some((key) => normalize(record?.[key]) === normalize(id))

function verdictFor(kind, record) {
  if (APPROVED[kind].includes(record.status)) return 'genuine'
  if (kind === 'receipt' && record.status === 'pending_approval') return 'pending'
  return 'unconfirmed'
}

/**
 * Returns { verdict, kind, record }. Verdicts:
 *   genuine      the registry holds an approved record
 *   pending      the receipt exists but is not signed yet
 *   unconfirmed  a record exists with a missing or unknown status
 *   missing      the registry answered and has no such record
 *   unreachable  the registry could not give a usable answer
 */
export async function verifyDocument(id, fetchImpl = fetch) {
  const request = (url) => fetchImpl(url, { cache: 'no-store', signal: AbortSignal.timeout(TIMEOUT_MS) })
  const found = (kind, record) => ({ verdict: verdictFor(kind, record), kind, record })
  const without = (verdict) => ({ verdict, kind: null, record: null })

  try {
    const response = await request(`/api/verify?id=${encodeURIComponent(id)}`)
    if (!response.ok) return without('unreachable')
    const { kind, record } = await response.json()
    if (kind === null) return without('missing')
    const keys = kind === 'receipt' ? ['id', 'receiptNumber'] : ['id', 'documentRef']
    return APPROVED[kind] && matches(record, id, ...keys) ? found(kind, record) : without('unreachable')
  } catch {
    return without('unreachable')
  }
}
