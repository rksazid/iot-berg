// What people who are not signed in may read, field by field.

const RECEIPT_ID_FIELDS = ['id', 'receiptNumber', 'status']
const RECEIPT_FIELDS = [
  ...RECEIPT_ID_FIELDS,
  'amount', 'amountInWords', 'balanceRemaining', 'clientAddress', 'clientContactPerson', 'clientEmail',
  'clientName', 'companyLogoUrl', 'coreContractValue', 'maintenanceCharge', 'maintenancePeriod',
  'otherAdditionalCharge', 'paymentCategory', 'paymentDate', 'paymentHead', 'paymentMode', 'projectName',
  'receiptDate', 'sealEnabled', 'serverCharge', 'serverPeriod', 'signatoryCompany', 'signatoryEmail',
  'signatoryName', 'signatoryRole', 'signatureDataUrl', 'signatureUrl', 'totalAdditionalCharges',
  'totalContractValue', 'transactionNote', 'verificationHash', 'workOrderId', 'workOrderRef',
]
const LETTER_ID_FIELDS = ['id', 'documentRef', 'status']
const LETTER_FIELDS = [
  ...LETTER_ID_FIELDS,
  'candidateName', 'department', 'designation', 'documentType', 'effectiveDate', 'issueDate', 'joiningDate',
  'probationMonths', 'reportingTo', 'responsibilities', 'roleCategory', 'salaryBDT', 'salaryInWords',
  'signatoryCompany', 'signatoryName', 'signatoryRole', 'signatureDataUrl', 'signatureUrl', 'title',
  'verificationHash', 'workplace',
]
const PARTNER_FIELDS = ['id', 'name', 'title', 'quote', 'category', 'sortOrder']

const pick = (record, fields) =>
  Object.fromEntries(fields.filter((field) => record[field] !== undefined).map((field) => [field, record[field]]))

const normalize = (value) => String(value ?? '').replace(/\s+/g, '').toLowerCase()

/** One receipt or letter by its number. Records that are not approved keep their details private. */
export function findDocument(state, id) {
  const target = normalize(id)
  const hasNumber = (...values) => values.some((value) => value && normalize(value) === target)

  const receipt = state.receipts.find((item) => hasNumber(item.id, item.receiptNumber))
  if (receipt) {
    const open = receipt.status === 'verified' || receipt.status === 'pending_approval'
    return { kind: 'receipt', record: pick(receipt, open ? RECEIPT_FIELDS : RECEIPT_ID_FIELDS) }
  }
  const letter = state.employeeDocuments.find((item) => hasNumber(item.id, item.documentRef))
  if (letter) {
    return { kind: 'letter', record: pick(letter, letter.status === 'issued' ? LETTER_FIELDS : LETTER_ID_FIELDS) }
  }
  return { kind: null, record: null }
}

const isWebUrl = (value) => typeof value === 'string' && /^https?:\/\//i.test(value) && URL.canParse(value)
const isImageSource = (value) =>
  isWebUrl(value) || (typeof value === 'string' && (/^\/(?!\/)/.test(value) || /^data:image\//i.test(value)))

export function publicPartners(partners) {
  return partners
    .filter((partner) => partner.active !== false)
    .map((partner) => ({
      ...pick(partner, PARTNER_FIELDS),
      websiteUrl: isWebUrl(partner.websiteUrl) ? partner.websiteUrl : null,
      logoUrl: isImageSource(partner.logoUrl) ? partner.logoUrl : null,
      logoDataUrl: isImageSource(partner.logoDataUrl) ? partner.logoDataUrl : null,
    }))
}
