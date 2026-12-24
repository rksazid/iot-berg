import { numberToWordsBDT } from './numberToWords.js'
import { adminRequest, registryAction } from './adminApi.js'

const WO_STORAGE_KEY = 'iotberg_work_orders_v5'
const REC_STORAGE_KEY = 'iotberg_payment_receipts_v5'
const PARTNERS_STORAGE_KEY = 'iotberg_trusted_partners_v1'
const BACKEND_INFO_KEY = 'iotberg_storage_backend'

// Safe, non-revealing reference number generator (Company Initial + Type + YYMM + 4-char opaque code)
const SAFE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'

export function generateNonRevealingId(prefix = 'IB-REC', existingIds = []) {
  const now = new Date()
  const yy = String(now.getFullYear()).slice(-2)
  const mm = String(now.getMonth() + 1).padStart(2, '0')

  for (let attempt = 0; attempt < 20; attempt += 1) {
    let suffix = ''
    for (let i = 0; i < 4; i += 1) {
      suffix += SAFE_ALPHABET.charAt(Math.floor(Math.random() * SAFE_ALPHABET.length))
    }
    const candidate = `${prefix}-${yy}${mm}-${suffix}`
    if (!existingIds.includes(candidate)) {
      return candidate
    }
  }
  return `${prefix}-${yy}${mm}-${Date.now().toString(36).slice(-4).toUpperCase()}`
}

export function generateWorkOrderRef(existingIds = []) {
  return generateNonRevealingId('IBSET-WO', existingIds)
}

export function generateReceiptNumber(existingIds = []) {
  return generateNonRevealingId('IB-REC', existingIds)
}

export const INITIAL_PARTNERS = [
  {
    id: 'IB-PTR-2611-SAZIN',
    name: 'Sazin Innovative Industries Ltd.',
    title: 'Industrial B2B Web & Dual CMS Partner (Canada & BD)',
    quote:
      'Partnered with IoT-Berg Software Engineering Team to power our industrial product catalogue, technical PDP, and multi-region infrastructure.',
    websiteUrl: 'https://www.sazin.com.bd',
    logoUrl: '/partners/sazin-logo.svg',
    logoDataUrl: null,
    category: 'Enterprise Client',
    sortOrder: 1,
    active: true,
    createdAt: '2026-11-02T10:00:00.000Z',
    updatedAt: '2026-11-02T10:00:00.000Z',
  },
  {
    id: 'IB-PTR-2611-NAKS',
    name: 'New Age Kids School',
    title: 'International School & Admissions Portal (Japan & BD)',
    quote:
      'Streamlined admissions, faculty directories, and 90+ academic cohorts across Japan and Bangladesh on a reliable cloud portal.',
    websiteUrl: 'https://newagekidsschool.com/',
    logoUrl: '/projects/kids-school-icon.svg',
    logoDataUrl: null,
    category: 'Institutional Partner',
    sortOrder: 2,
    active: true,
    createdAt: '2026-10-15T10:00:00.000Z',
    updatedAt: '2026-10-15T10:00:00.000Z',
  },
  {
    id: 'IB-PTR-2611-DAKHIL',
    name: 'Dakhil 2012 - Khulna Alia',
    title: 'Financial Transparency & Welfare Fund PWA',
    quote:
      '100% transparent monthly financial ledgers, verified donation workflows, and live community collaboration.',
    websiteUrl: 'https://dakhil-2012-khulna-alia.vercel.app',
    logoUrl: '/projects/dakhil-2012-icon.png',
    logoDataUrl: null,
    category: 'Community Portal',
    sortOrder: 3,
    active: true,
    createdAt: '2026-10-10T10:00:00.000Z',
    updatedAt: '2026-10-10T10:00:00.000Z',
  },
  {
    id: 'IB-PTR-2611-RIFFAT',
    name: "Riffat's Classroom",
    title: 'English Learning LMS & Daily Grammar Challenges',
    quote:
      'A warm, student-centered digital classroom empowering young learners with structured grammar mastery and exam preparation.',
    websiteUrl: 'https://riffats-classroom.vercel.app/',
    logoUrl: '/projects/riffats-classroom-icon.svg',
    logoDataUrl: null,
    category: 'EdTech LMS',
    sortOrder: 4,
    active: true,
    createdAt: '2026-11-10T10:00:00.000Z',
    updatedAt: '2026-11-10T10:00:00.000Z',
  },
]

function loadStored(key, fallback) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return fallback
    }
    const raw = localStorage.getItem(key)
    if (raw === null) {
      localStorage.setItem(key, JSON.stringify(fallback))
      return fallback
    }
    const data = JSON.parse(raw)
    if (Array.isArray(data)) {
      return data
    }
    return fallback
  } catch (err) {
    console.warn(`Failed to read ${key} from storage:`, err)
    return fallback
  }
}

function persist(key, data) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return
    }
    localStorage.setItem(key, JSON.stringify(data))
  } catch (err) {
    console.warn(`Failed to persist ${key} to storage:`, err)
  }
}

// Applies a change to the local copy and sends it to the server. If the server
// refuses, the local copy goes back to what it was and the caller gets the error.
async function commit(key, change, toPayload) {
  const before = localStorage.getItem(key)
  const result = change()
  const changed = localStorage.getItem(key)
  try {
    await registryAction(toPayload(result))
  } catch (err) {
    // An expired session has already cleared the records. Do not bring them back.
    if (localStorage.getItem(key) === changed) {
      if (before === null) localStorage.removeItem(key)
      else localStorage.setItem(key, before)
    }
    throw err
  }
  return result
}

export const workOrderStore = {
  getStorageBackend() {
    if (typeof window === 'undefined' || !window.localStorage) return 'local'
    return localStorage.getItem(BACKEND_INFO_KEY) || 'vercel-blob'
  },

  /** Replaces the local copy with the server's records. */
  async syncFromCloud() {
    let synced = false
    try {
      const data = await adminRequest('/api/registry')
      localStorage.setItem(BACKEND_INFO_KEY, data.storageBackend)
      persist(WO_STORAGE_KEY, data.workOrders)
      persist(REC_STORAGE_KEY, data.receipts)
      persist(PARTNERS_STORAGE_KEY, data.partners)
      synced = true
    } catch (err) {
      console.warn('Registry sync failed:', err.message)
    }
    return {
      workOrders: this.getWorkOrders(),
      receipts: this.getReceipts(),
      partners: this.getPartners(),
      storageBackend: this.getStorageBackend(),
      synced,
    }
  },

  /** Removes client records from this browser on sign out. */
  clearLocal() {
    for (const key of [WO_STORAGE_KEY, REC_STORAGE_KEY, PARTNERS_STORAGE_KEY]) localStorage.removeItem(key)
  },

  getWorkOrders() {
    const rawOrders = loadStored(WO_STORAGE_KEY, [])
    const receipts = this.getReceipts()

    return rawOrders.map((wo) => {
      const woNormId = (wo.id || '').replace(/\s+/g, '').toLowerCase()
      const woNormRef = (wo.workOrderRef || '').replace(/\s+/g, '').toLowerCase()
      const woNormClientPo = (wo.clientPoRef || '').replace(/\s+/g, '').toLowerCase()

      const payments = receipts.filter((r) => {
        if (r.status === 'revoked') return false
        const rNormWo = (r.workOrderId || '').replace(/\s+/g, '').toLowerCase()
        const rNormRef = (r.workOrderRef || '').replace(/\s+/g, '').toLowerCase()
        return (
          rNormWo === woNormId ||
          rNormWo === woNormRef ||
          (woNormClientPo && rNormWo === woNormClientPo) ||
          rNormRef === woNormId ||
          rNormRef === woNormRef ||
          (woNormClientPo && rNormRef === woNormClientPo)
        )
      })

      const actualReceived = payments.reduce((sum, r) => sum + (Number(r.amount) || 0), 0)
      const contractVal = Number(wo.contractValue) || 480000
      const balanceDue = Math.max(0, contractVal - actualReceived)

      return {
        ...wo,
        contractValue: contractVal,
        totalReceived: actualReceived,
        balanceDue,
        payments,
        paymentsCount: payments.length,
        hasPayments: actualReceived > 0,
        isFullyPaid: actualReceived >= contractVal && contractVal > 0,
      }
    })
  },

  getWorkOrder(id) {
    const all = this.getWorkOrders()
    const norm = (id || '').replace(/\s+/g, '').toLowerCase()
    return (
      all.find(
        (item) =>
          item.id === id ||
          (item.id || '').replace(/\s+/g, '').toLowerCase() === norm ||
          (item.workOrderRef || '').replace(/\s+/g, '').toLowerCase() === norm ||
          (item.clientPoRef && item.clientPoRef.replace(/\s+/g, '').toLowerCase() === norm),
      ) || null
    )
  },

  getPaymentsForWorkOrder(workOrderId) {
    const receipts = this.getReceipts()
    const norm = (workOrderId || '').replace(/\s+/g, '').toLowerCase()
    return receipts.filter((r) => {
      if (r.status === 'revoked') return false
      const rNormWo = (r.workOrderId || '').replace(/\s+/g, '').toLowerCase()
      const rNormRef = (r.workOrderRef || '').replace(/\s+/g, '').toLowerCase()
      return rNormWo === norm || rNormRef === norm
    })
  },

  _prepareWorkOrder(workOrderData) {
    const all = loadStored(WO_STORAGE_KEY, [])
    const now = new Date().toISOString()

    const coreVal = Number(workOrderData.coreContractValue) || Number(workOrderData.contractValue) || 0
    const serverCharge = Number(workOrderData.serverCharge) || 0
    const maintenanceCharge = Number(workOrderData.maintenanceCharge) || 0
    const otherAdditionalCharge = Number(workOrderData.otherAdditionalCharge) || 0
    const totalAdditionalCharges = serverCharge + maintenanceCharge + otherAdditionalCharge
    const contractVal = coreVal + totalAdditionalCharges

    const existingIndex = all.findIndex((item) => item.id === workOrderData.id)

    let savedItem
    if (existingIndex >= 0) {
      savedItem = {
        ...all[existingIndex],
        ...workOrderData,
        coreContractValue: coreVal,
        serverCharge,
        serverPeriod: workOrderData.serverPeriod || '1 Year',
        maintenanceCharge,
        maintenancePeriod: workOrderData.maintenancePeriod || '1 Year',
        otherAdditionalCharge,
        otherAdditionalNote: workOrderData.otherAdditionalNote || '',
        totalAdditionalCharges,
        hasAdditionalCharges: totalAdditionalCharges > 0,
        contractValue: contractVal,
        updatedAt: now,
      }
      all[existingIndex] = savedItem
    } else {
      const existingIds = all.map((item) => item.id)
      const generatedId = workOrderData.id || generateWorkOrderRef(existingIds)
      savedItem = {
        ...workOrderData,
        id: generatedId,
        workOrderRef: workOrderData.workOrderRef || generatedId,
        coreContractValue: coreVal,
        serverCharge,
        serverPeriod: workOrderData.serverPeriod || '1 Year',
        maintenanceCharge,
        maintenancePeriod: workOrderData.maintenancePeriod || '1 Year',
        otherAdditionalCharge,
        otherAdditionalNote: workOrderData.otherAdditionalNote || '',
        totalAdditionalCharges,
        hasAdditionalCharges: totalAdditionalCharges > 0,
        contractValue: contractVal,
        status: workOrderData.status || 'active',
        createdAt: now,
        updatedAt: now,
      }
      all.unshift(savedItem)
    }

    persist(WO_STORAGE_KEY, all)
    return savedItem
  },

  saveWorkOrderAsync(workOrderData) {
    return commit(
      WO_STORAGE_KEY,
      () => this._prepareWorkOrder(workOrderData),
      (workOrder) => ({ action: 'saveWorkOrder', workOrder }),
    )
  },

  async deleteWorkOrderAsync(id) {
    await registryAction({ action: 'deleteWorkOrder', id })
    persist(WO_STORAGE_KEY, loadStored(WO_STORAGE_KEY, []).filter((item) => item.id !== id))
  },

  getReceipts() {
    return loadStored(REC_STORAGE_KEY, [])
  },

  getReceipt(id) {
    const all = this.getReceipts()
    const norm = (id || '').replace(/\s+/g, '').toLowerCase()
    return (
      all.find(
        (item) =>
          item.id === id ||
          item.receiptNumber === id ||
          (item.id || '').replace(/\s+/g, '').toLowerCase() === norm ||
          (item.receiptNumber || '').replace(/\s+/g, '').toLowerCase() === norm,
      ) || null
    )
  },

  _prepareReceipt(receiptData) {
    const all = this.getReceipts()
    const now = new Date().toISOString()

    const amountNum = Number(receiptData.amount) || 0
    const inWords = receiptData.amountInWords || numberToWordsBDT(amountNum)

    const linkedWo = receiptData.workOrderId ? this.getWorkOrder(receiptData.workOrderId) : null
    const coreVal =
      receiptData.coreContractValue != null
        ? Number(receiptData.coreContractValue)
        : linkedWo?.coreContractValue || 450000
    const serverCharge =
      receiptData.serverCharge != null
        ? Number(receiptData.serverCharge)
        : linkedWo?.serverCharge != null
        ? linkedWo.serverCharge
        : 30000
    const serverPeriod = receiptData.serverPeriod || linkedWo?.serverPeriod || '1 Year'
    const maintenanceCharge =
      receiptData.maintenanceCharge != null
        ? Number(receiptData.maintenanceCharge)
        : linkedWo?.maintenanceCharge || 0
    const maintenancePeriod =
      receiptData.maintenancePeriod || linkedWo?.maintenancePeriod || '1 Year'
    const totalAdditionalCharges =
      serverCharge + maintenanceCharge + (Number(receiptData.otherAdditionalCharge) || 0)
    const totalContractValue = receiptData.totalContractValue
      ? Number(receiptData.totalContractValue)
      : coreVal + totalAdditionalCharges

    const otherReceiptsForWo = linkedWo
      ? all.filter(
          (r) =>
            (r.workOrderId === linkedWo.id || r.workOrderId === linkedWo.workOrderRef) &&
            r.id !== receiptData.id &&
            r.receiptNumber !== receiptData.receiptNumber &&
            r.status !== 'revoked',
        )
      : []
    const previouslyReceived = otherReceiptsForWo.reduce(
      (sum, r) => sum + (Number(r.amount) || 0),
      0,
    )
    const balanceRemaining = Math.max(0, totalContractValue - (previouslyReceived + amountNum))

    const paymentHead =
      receiptData.paymentHead || receiptData.paymentCategory || 'Advance Payment'

    const existingIndex = all.findIndex(
      (item) =>
        item.id === receiptData.id ||
        (receiptData.receiptNumber && item.receiptNumber === receiptData.receiptNumber),
    )

    const resolvedWorkOrderRef =
      receiptData.workOrderRef || linkedWo?.workOrderRef || linkedWo?.id || receiptData.workOrderId

    let savedItem
    if (existingIndex >= 0) {
      savedItem = {
        ...all[existingIndex],
        ...receiptData,
        workOrderRef: resolvedWorkOrderRef,
        paymentHead,
        paymentCategory: paymentHead,
        coreContractValue: coreVal,
        serverCharge,
        serverPeriod,
        maintenanceCharge,
        maintenancePeriod,
        totalAdditionalCharges,
        totalContractValue,
        balanceRemaining,
        amount: amountNum,
        amountInWords: inWords,
        status: receiptData.status || all[existingIndex].status || 'pending_approval',
        signatureUrl:
          receiptData.signatureUrl !== undefined
            ? receiptData.signatureUrl
            : all[existingIndex].signatureUrl,
        signatureDataUrl:
          receiptData.signatureDataUrl !== undefined
            ? receiptData.signatureDataUrl
            : all[existingIndex].signatureDataUrl,
        updatedAt: now,
      }
      if (savedItem.status === 'verified' && !savedItem.approvedAt) {
        savedItem.approvedAt = now
      }
      all[existingIndex] = savedItem
    } else {
      const existingIds = all.map((item) => item.id)
      const generatedId = receiptData.id || generateReceiptNumber(existingIds)

      const randomSeed = Math.random().toString(36).substring(2, 15)
      const hash = `ib_${Date.now().toString(16)}_${randomSeed}_verified`

      savedItem = {
        ...receiptData,
        id: generatedId,
        receiptNumber: generatedId,
        workOrderRef: resolvedWorkOrderRef,
        paymentHead,
        paymentCategory: paymentHead,
        coreContractValue: coreVal,
        serverCharge,
        serverPeriod,
        maintenanceCharge,
        maintenancePeriod,
        totalAdditionalCharges,
        totalContractValue,
        balanceRemaining,
        amount: amountNum,
        amountInWords: inWords,
        status: receiptData.status || 'pending_approval',
        verificationHash: receiptData.verificationHash || hash,
        createdAt: now,
        updatedAt: now,
      }
      if (savedItem.status === 'verified') {
        savedItem.approvedAt = now
      }
      all.unshift(savedItem)
    }

    persist(REC_STORAGE_KEY, all)
    return savedItem
  },

  saveReceiptAsync(receiptData) {
    return commit(
      REC_STORAGE_KEY,
      () => this._prepareReceipt(receiptData),
      (receipt) => ({ action: 'saveReceipt', receipt }),
    )
  },

  async deleteReceiptAsync(id) {
    await registryAction({ action: 'deleteReceipt', id })
    persist(REC_STORAGE_KEY, this.getReceipts().filter((item) => item.id !== id && item.receiptNumber !== id))
  },

  getSummaryStats() {
    const workOrders = this.getWorkOrders()
    const receipts = this.getReceipts()

    const totalContractValue = workOrders.reduce(
      (sum, wo) => sum + (Number(wo.contractValue) || 0),
      0,
    )
    const totalCoreValue = workOrders.reduce(
      (sum, wo) =>
        sum +
        (Number(wo.coreContractValue) ||
          Number(wo.contractValue) - (Number(wo.totalAdditionalCharges) || 0)),
      0,
    )
    const totalServerValue = workOrders.reduce((sum, wo) => sum + (Number(wo.serverCharge) || 0), 0)
    const totalMaintenanceValue = workOrders.reduce(
      (sum, wo) => sum + (Number(wo.maintenanceCharge) || 0),
      0,
    )
    const totalAdditionalCharges = totalServerValue + totalMaintenanceValue

    const totalPaymentsReceived = receipts.reduce((sum, r) => sum + (Number(r.amount) || 0), 0)
    const pendingBalance = Math.max(0, totalContractValue - totalPaymentsReceived)
    const activeProjectsCount = workOrders.filter(
      (wo) => wo.status === 'active' || wo.status === 'in_progress',
    ).length
    const collectionRate =
      totalContractValue > 0 ? Math.round((totalPaymentsReceived / totalContractValue) * 100) : 0

    return {
      totalContractValue,
      totalCoreValue,
      totalServerValue,
      totalMaintenanceValue,
      totalAdditionalCharges,
      totalPaymentsReceived,
      pendingBalance,
      collectionRate,
      activeProjectsCount,
      workOrdersCount: workOrders.length,
      receiptsCount: receipts.length,
      partnersCount: this.getPartners().filter((p) => p.active !== false).length,
      storageBackend: this.getStorageBackend(),
    }
  },

  getPartners() {
    const list = loadStored(PARTNERS_STORAGE_KEY, INITIAL_PARTNERS)
    return [...list].sort((a, b) => (Number(a.sortOrder) || 99) - (Number(b.sortOrder) || 99))
  },

  _preparePartner(partnerData) {
    const all = loadStored(PARTNERS_STORAGE_KEY, INITIAL_PARTNERS)
    const now = new Date().toISOString()
    const existingIndex = all.findIndex((item) => item.id === partnerData.id)

    let savedItem
    if (existingIndex >= 0) {
      savedItem = {
        ...all[existingIndex],
        ...partnerData,
        updatedAt: now,
      }
      all[existingIndex] = savedItem
    } else {
      const existingIds = all.map((p) => p.id)
      const generatedId = partnerData.id || generateNonRevealingId('IB-PTR', existingIds)
      savedItem = {
        ...partnerData,
        id: generatedId,
        sortOrder: partnerData.sortOrder != null ? Number(partnerData.sortOrder) : all.length + 1,
        active: partnerData.active !== false,
        createdAt: now,
        updatedAt: now,
      }
      all.push(savedItem)
    }

    persist(PARTNERS_STORAGE_KEY, all)
    return savedItem
  },

  savePartnerAsync(partnerData) {
    return commit(
      PARTNERS_STORAGE_KEY,
      () => this._preparePartner(partnerData),
      (partner) => ({ action: 'savePartner', partner }),
    )
  },

  async deletePartnerAsync(id) {
    await registryAction({ action: 'deletePartner', id })
    persist(PARTNERS_STORAGE_KEY, loadStored(PARTNERS_STORAGE_KEY, []).filter((item) => item.id !== id))
  },
}
