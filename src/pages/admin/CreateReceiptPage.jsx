import { useState, useEffect, useRef } from 'react'
import { useNavigate, useSearchParams, useParams, Link } from 'react-router-dom'
import { workOrderStore, generateReceiptNumber } from '../../lib/workOrderStore'
import { numberToWordsBDT, formatCurrencyBDT } from '../../lib/numberToWords'
import { optimizeImage } from '../../lib/imageOptimizer'
import { uploadToVercelBlob } from '../../lib/blobStorage'
import { generateQrDataUrl } from '../../lib/qrCode'
import { formatDate } from '../../lib/formatDate'
import { useAuth } from '../../context/AuthContext'
import { Field, ImageUpload, PageHead, Status } from '../../components/admin/ui'

const PRESET_PAYMENT_HEADS = [
  'Advance Payment',
  'Milestone 1 Payment',
  'Milestone 2 / Progress Payment',
  'Server & Cloud Hosting (1-Year)',
  'Software Maintenance & SLA Support (1-Year)',
  'Final Settlement & Handover',
]

export function CreateReceiptPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { receiptId: routeReceiptId } = useParams()
  const { currentUser } = useAuth()

  const editId = routeReceiptId || searchParams.get('edit') || null
  const isEditMode = Boolean(editId)

  const workOrders = workOrderStore.getWorkOrders()
  const preselectedWoId = searchParams.get('workOrderId') || (workOrders[0]?.id || '')

  const [selectedWoId, setSelectedWoId] = useState(preselectedWoId)
  const [selectedWo, setSelectedWo] = useState(null)
  const [isLoadedFromStorage, setIsLoadedFromStorage] = useState(false)
  const [existingReceiptNumber, setExistingReceiptNumber] = useState(() =>
    isEditMode ? '' : generateReceiptNumber(workOrderStore.getReceipts().map((r) => r.id)),
  )
  const [receiptStatus, setReceiptStatus] = useState('pending_approval')

  // Payment Particulars
  const [paymentHead, setPaymentHead] = useState('Advance Payment')
  const [amount, setAmount] = useState('90000')
  const [percentHelper, setPercentHelper] = useState('18.8')
  const [paymentMode, setPaymentMode] = useState('Cash')
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0])
  const [transactionNote, setTransactionNote] = useState('')

  // Client & Work Order Context
  const [clientName, setClientName] = useState('')
  const [clientContactPerson, setClientContactPerson] = useState('')
  const [clientEmail, setClientEmail] = useState('')
  const [clientAddress, setClientAddress] = useState('')
  const [projectName, setProjectName] = useState('')
  const [totalContractValue, setTotalContractValue] = useState(480000)
  const [coreContractValue, setCoreContractValue] = useState(450000)
  const [serverCharge, setServerCharge] = useState(30000)
  const [serverPeriod, setServerPeriod] = useState('1 Year')
  const [maintenanceCharge, setMaintenanceCharge] = useState(0)
  const [maintenancePeriod, setMaintenancePeriod] = useState('1 Year')
  const [totalAdditionalCharges, setTotalAdditionalCharges] = useState(30000)
  const [previouslyReceived, setPreviouslyReceived] = useState(0)
  const [currentBalanceDue, setCurrentBalanceDue] = useState(480000)

  // Signatory
  const [signatoryName, setSignatoryName] = useState('MD. Rezaul Karim')
  const [signatoryRole, setSignatoryRole] = useState('Project Manager & Team Lead')
  const [signatureUrl, setSignatureUrl] = useState('')
  const [signatureDataUrl, setSignatureDataUrl] = useState('')
  const [signatureStats, setSignatureStats] = useState(null)
  const [isOptimizing, setIsOptimizing] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  // Canvas drawing state
  const canvasRef = useRef(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [signatureMode, setSignatureMode] = useState('upload') // 'upload' | 'draw' | 'seal'

  // QR Preview
  const [previewQr, setPreviewQr] = useState('')

  const populateFromExisting = (existing) => {
    setExistingReceiptNumber(existing.receiptNumber || existing.id)
    setSelectedWoId(existing.workOrderId || '')
    setPaymentHead(existing.paymentHead || existing.paymentCategory || 'Advance Payment')
    setAmount(String(existing.amount || ''))
    setPaymentMode(existing.paymentMode || 'Cash')
    setPaymentDate(existing.paymentDate || existing.receiptDate || new Date().toISOString().split('T')[0])
    setTransactionNote(existing.transactionNote || '')
    setClientName(existing.clientName || '')
    setClientContactPerson(existing.clientContactPerson || '')
    setClientEmail(existing.clientEmail || '')
    setClientAddress(existing.clientAddress || '')
    setProjectName(existing.projectName || '')
    const totVal = Number(existing.totalContractValue) || 480000
    setTotalContractValue(totVal)
    setCoreContractValue(existing.coreContractValue || 450000)
    setServerCharge(existing.serverCharge != null ? existing.serverCharge : 30000)
    setServerPeriod(existing.serverPeriod || '1 Year')
    setMaintenanceCharge(existing.maintenanceCharge != null ? existing.maintenanceCharge : 0)
    setMaintenancePeriod(existing.maintenancePeriod || '1 Year')
    setTotalAdditionalCharges(existing.totalAdditionalCharges || 30000)
    setSignatoryName(existing.signatoryName || 'MD. Rezaul Karim')
    setSignatoryRole(existing.signatoryRole || 'Project Manager & Team Lead')
    setSignatureUrl(existing.signatureUrl || existing.signatureDataUrl || '')
    setSignatureDataUrl(existing.signatureDataUrl || '')
    setReceiptStatus(existing.status || 'pending_approval')
    if (totVal > 0 && existing.amount) {
      setPercentHelper(((Number(existing.amount) / totVal) * 100).toFixed(1))
    }
  }

  // Load existing receipt if editing (syncs from cloud too so cross-device works seamlessly)
  useEffect(() => {
    let active = true
    async function init() {
      if (editId) {
        const localMatch = workOrderStore.getReceipt(editId)
        if (localMatch && active) {
          populateFromExisting(localMatch)
        }
        await workOrderStore.syncFromCloud()
        const remoteMatch = workOrderStore.getReceipt(editId)
        if (remoteMatch && active) {
          populateFromExisting(remoteMatch)
        }
      } else {
        await workOrderStore.syncFromCloud()
        // On a fresh page load the orders only arrive now, so pick the default here.
        if (active) setSelectedWoId((current) => current || workOrderStore.getWorkOrders()[0]?.id || '')
      }
      if (active) {
        setIsLoadedFromStorage(true)
      }
    }
    init()
    return () => {
      active = false
    }
  }, [editId])

  // Populate context from selected Work Order
  useEffect(() => {
    if (!isLoadedFromStorage) return
    if (selectedWoId) {
      const wo = workOrderStore.getWorkOrder(selectedWoId)
      if (wo) {
        setSelectedWo(wo)
        // If creating new OR switching work orders manually, sync WO defaults
        if (!isEditMode) {
          setClientName(wo.clientName)
          setClientContactPerson(wo.clientContactPerson || '')
          setClientEmail(wo.clientEmail || '')
          setClientAddress(wo.clientAddress || '')
          setProjectName(wo.projectName)
          setTotalContractValue(wo.contractValue)
          setCoreContractValue(
            wo.coreContractValue || wo.contractValue - (wo.totalAdditionalCharges || 30000),
          )
          setServerCharge(wo.serverCharge != null ? wo.serverCharge : 30000)
          setServerPeriod(wo.serverPeriod || '1 Year')
          setMaintenanceCharge(wo.maintenanceCharge != null ? wo.maintenanceCharge : 0)
          setMaintenancePeriod(wo.maintenancePeriod || '1 Year')
          setTotalAdditionalCharges(wo.totalAdditionalCharges || 30000)
        }

        // Existing payments under this work order (excluding current edited receipt)
        const existingPayments = (wo.payments || []).filter(
          (r) => !editId || (r.id !== editId && r.receiptNumber !== editId),
        )
        const prevRec = existingPayments.reduce((sum, r) => sum + (Number(r.amount) || 0), 0)
        setPreviouslyReceived(prevRec)
        const due = Math.max(0, wo.contractValue - prevRec)
        setCurrentBalanceDue(due)

        if (!isEditMode) {
          const defaultAmt = prevRec === 0 ? 90000 : due
          setAmount(String(defaultAmt))
          setPercentHelper(
            wo.contractValue > 0 ? ((defaultAmt / wo.contractValue) * 100).toFixed(1) : '',
          )
          setTransactionNote(
            `Received ${formatCurrencyBDT(defaultAmt)} via ${paymentMode.toLowerCase()} against Work Order ${wo.workOrderRef || wo.id} (${paymentHead}).`,
          )
        }
      }
    } else {
      setSelectedWo(null)
      setPreviouslyReceived(0)
      setCurrentBalanceDue(totalContractValue)
    }
  }, [selectedWoId, isLoadedFromStorage])

  useEffect(() => {
    const targetId = existingReceiptNumber || editId || 'IB-REC-PREVIEW'
    const previewUrl = `${window.location.origin}/verify/${encodeURIComponent(targetId)}`
    generateQrDataUrl(previewUrl, { width: 120, margin: 1 }).then(setPreviewQr)
  }, [editId, existingReceiptNumber])

  // Amount in words
  const amountNum = Number(amount) || 0
  const amountWords = numberToWordsBDT(amountNum)
  const balanceAfterThisPayment = Math.max(0, currentBalanceDue - amountNum)

  // Handle Amount change: auto-compute percentage
  const handleAmountChange = (val) => {
    setAmount(val)
    const num = Number(val) || 0
    if (totalContractValue > 0) {
      const computedPct = ((num / totalContractValue) * 100).toFixed(1)
      setPercentHelper(computedPct)
    }
  }

  // Handle Percentage helper change: auto-compute amount
  const handlePercentHelperChange = (pctStr) => {
    setPercentHelper(pctStr)
    const pct = Number(pctStr)
    if (!isNaN(pct) && totalContractValue > 0) {
      const computedAmt = Math.round((totalContractValue * pct) / 100)
      setAmount(String(computedAmt))
      if (selectedWoId) {
        setTransactionNote(
          `Received ${formatCurrencyBDT(computedAmt)} (${pct}% allocation) via ${paymentMode.toLowerCase()} against Work Order ${selectedWoId} for ${paymentHead}.`,
        )
      }
    }
  }

  // Apply Quick Helper Pill
  const applyQuickPill = (targetAmount, label) => {
    setAmount(String(targetAmount))
    if (totalContractValue > 0) {
      setPercentHelper(((targetAmount / totalContractValue) * 100).toFixed(1))
    }
    if (selectedWoId) {
      setTransactionNote(
        `Received ${formatCurrencyBDT(targetAmount)} (${label}) via ${paymentMode.toLowerCase()} against Work Order ${selectedWoId} for ${paymentHead}.`,
      )
    }
  }

  // Handle Signature File Upload & Optimization
  const handleSignatureUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsOptimizing(true)
    try {
      let dataUrl = ''
      let contentType = 'image/png'

      try {
        // 1. Optimize image locally in Canvas
        const optimized = await optimizeImage(file, {
          maxWidth: 600,
          maxHeight: 250,
          outputType: 'image/png',
          trimWhitespace: true,
        })
        dataUrl = optimized.dataUrl
        setSignatureStats({
          originalSize: Math.round(optimized.originalSizeBytes / 1024),
          optimizedSize: Math.round(optimized.sizeBytes / 1024),
          reduction: optimized.reductionPercent,
        })
      } catch (optErr) {
        console.warn('Canvas optimization fallback to raw file:', optErr)
        contentType = file.type || 'image/png'
        dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = (ev) => resolve(ev.target.result)
          reader.onerror = () => reject(new Error('Failed to read signature file'))
          reader.readAsDataURL(file)
        })
      }

      // Set optimized preview & inline data fallback immediately
      setSignatureDataUrl(dataUrl)
      setSignatureUrl(dataUrl)

      // 2. Upload to Vercel Object Storage (Blob)
      setIsUploading(true)
      const uploadRes = await uploadToVercelBlob({
        filename: `signature-${Date.now()}.png`,
        base64Data: dataUrl,
        contentType,
      })

      if (uploadRes?.url) {
        setSignatureUrl(uploadRes.url)
      }
    } catch (err) {
      console.error('Signature optimization/upload failed:', err)
      alert(`Signature not uploaded: ${err.message}`)
    } finally {
      setIsOptimizing(false)
      setIsUploading(false)
    }
  }

  // Initialize and resize canvas with HiDPI support
  const initCanvas = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    if (!rect.width || !rect.height) return

    const dpr = window.devicePixelRatio || 1
    const targetWidth = Math.round(rect.width * dpr)
    const targetHeight = Math.round(rect.height * dpr)

    if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
      canvas.width = targetWidth
      canvas.height = targetHeight

      const ctx = canvas.getContext('2d')
      ctx.scale(dpr, dpr)
      ctx.strokeStyle = '#0f766e'
      ctx.lineWidth = 2.5
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
    }
  }

  useEffect(() => {
    if (signatureMode === 'draw') {
      const raf = requestAnimationFrame(initCanvas)
      window.addEventListener('resize', initCanvas)
      return () => {
        cancelAnimationFrame(raf)
        window.removeEventListener('resize', initCanvas)
      }
    }
  }, [signatureMode])

  // Coordinate normalizer accurately mapping screen pointer to canvas space
  const getCanvasCoords = (e) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0 }
    const rect = canvas.getBoundingClientRect()

    let clientX = e.clientX
    let clientY = e.clientY

    if (e.touches && e.touches.length > 0) {
      clientX = e.touches[0].clientX
      clientY = e.touches[0].clientY
    }

    const scaleX = (canvas.width / (window.devicePixelRatio || 1)) / (rect.width || 1)
    const scaleY = (canvas.height / (window.devicePixelRatio || 1)) / (rect.height || 1)

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    }
  }

  // Canvas Drawing Handlers with Pointer Events Support
  const startDrawing = (e) => {
    e.preventDefault()
    const canvas = canvasRef.current
    if (!canvas) return

    if (e.target.setPointerCapture && e.pointerId != null) {
      try {
        e.target.setPointerCapture(e.pointerId)
      } catch (err) {
        // ignore
      }
    }

    const { x, y } = getCanvasCoords(e)
    const ctx = canvas.getContext('2d')
    ctx.beginPath()
    ctx.moveTo(x, y)
    setIsDrawing(true)
  }

  const draw = (e) => {
    if (!isDrawing) return
    e.preventDefault()
    const canvas = canvasRef.current
    if (!canvas) return

    const { x, y } = getCanvasCoords(e)
    const ctx = canvas.getContext('2d')
    ctx.lineTo(x, y)
    ctx.stroke()
  }

  const stopDrawing = async (e) => {
    if (!isDrawing) return
    setIsDrawing(false)
    const canvas = canvasRef.current
    if (!canvas) return

    if (e && e.target.releasePointerCapture && e.pointerId != null) {
      try {
        e.target.releasePointerCapture(e.pointerId)
      } catch (err) {
        // ignore
      }
    }

    try {
      const optimized = await optimizeImage(canvas.toDataURL('image/png'), {
        maxWidth: 600,
        maxHeight: 250,
        outputType: 'image/png',
        trimWhitespace: true,
      })
      setSignatureDataUrl(optimized.dataUrl)
      setSignatureUrl(optimized.dataUrl)

      setIsUploading(true)
      const uploadRes = await uploadToVercelBlob({
        filename: `drawn-sig-${Date.now()}.png`,
        base64Data: optimized.dataUrl,
        contentType: 'image/png',
      })
      if (uploadRes?.url) {
        setSignatureUrl(uploadRes.url)
      }
    } catch (err) {
      console.warn('Canvas optimization note:', err)
    } finally {
      setIsUploading(false)
    }
  }

  const clearCanvas = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.save()
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.restore()
    setSignatureUrl('')
    setSignatureDataUrl('')
    setSignatureStats(null)
  }

  // Handle Form Submit (Create or Edit, Approve or Save Draft)
  const handleSaveReceipt = async (e, targetStatus = 'verified') => {
    if (e && e.preventDefault) e.preventDefault()
    setIsSaving(true)

    try {
      const finalSignatureUrl = signatureUrl || signatureDataUrl || null
      const finalSignatureDataUrl =
        signatureDataUrl || (signatureUrl && signatureUrl.startsWith('data:') ? signatureUrl : null)

      const savedReceipt = await workOrderStore.saveReceiptAsync({
        ...(isEditMode
          ? { id: editId, receiptNumber: existingReceiptNumber || editId }
          : existingReceiptNumber
          ? { id: existingReceiptNumber, receiptNumber: existingReceiptNumber }
          : {}),
        workOrderId: selectedWoId,
        workOrderRef: selectedWo?.workOrderRef || selectedWoId,
        clientName,
        clientContactPerson,
        clientEmail,
        clientAddress,
        projectName,
        amount: amountNum,
        amountInWords: amountWords,
        paymentHead,
        paymentCategory: paymentHead,
        paymentMode,
        paymentDate,
        receiptDate: paymentDate,
        transactionNote,
        totalContractValue,
        coreContractValue,
        serverCharge,
        serverPeriod,
        maintenanceCharge,
        maintenancePeriod,
        totalAdditionalCharges,
        balanceRemaining: balanceAfterThisPayment,
        signatoryName,
        signatoryRole,
        signatoryCompany: 'IoT-Berg Engineering',
        signatoryEmail: currentUser?.email || 'rksazid@gmail.com',
        signatureUrl: finalSignatureUrl,
        signatureDataUrl: finalSignatureDataUrl,
        sealEnabled: true,
        status: targetStatus,
      })

      if (targetStatus === 'verified') {
        navigate(`/admin/receipts?${isEditMode ? 'approved' : 'issued'}=${encodeURIComponent(savedReceipt.id)}`)
      } else {
        navigate(`/admin/receipts?saved=${encodeURIComponent(savedReceipt.id)}`)
      }
    } catch (err) {
      console.error('Failed to save receipt:', err)
      alert(`Receipt not saved: ${err.message}`)
    } finally {
      setIsSaving(false)
    }
  }

  const number = existingReceiptNumber || editId || 'Draft'
  const isApproved = receiptStatus === 'verified'
  const signature = signatureUrl || signatureDataUrl
  const busy = isOptimizing ? 'Preparing the signature' : isUploading ? 'Uploading the signature' : null
  const noteFor = (head) =>
    `Received ${formatCurrencyBDT(amountNum)} via ${paymentMode.toLowerCase()} against Work Order ${selectedWoId} for ${head}.`

  return (
    <>
      <PageHead
        title={isEditMode ? 'Review receipt' : 'New receipt'}
        actions={<Link to="/admin/receipts" className="button button-secondary">All receipts</Link>}
      >
        <span className="ref">{number}</span>
      </PageHead>

      {isEditMode && (
        <p className={`notice ${isApproved ? 'is-good' : 'is-wait'}`}>
          {isApproved
            ? 'This receipt is approved. Anything you change here also changes on its public page.'
            : 'Check the details, add your signature, then approve. Until then the public page says it is not signed.'}
        </p>
      )}

      <div className="receipt-desk">
        <form onSubmit={(e) => handleSaveReceipt(e, 'verified')}>
          <fieldset>
            <legend>Work order</legend>
            <Field id="wo-select" label="Paid against" as="select" value={selectedWoId} onChange={(e) => setSelectedWoId(e.target.value)}>
              <option value="">No work order</option>
              {workOrders.map((wo) => (
                <option key={wo.id} value={wo.id}>{wo.clientName} ({wo.id}), {formatCurrencyBDT(wo.balanceDue)} due</option>
              ))}
            </Field>

            <div className="form-row">
              <Field id="client-name" label="Client" required value={clientName} onChange={(e) => setClientName(e.target.value)} />
              <Field id="client-attn" label="Contact person and title" value={clientContactPerson} onChange={(e) => setClientContactPerson(e.target.value)} />
            </div>
            <Field id="project-title" label="Project" required value={projectName} onChange={(e) => setProjectName(e.target.value)} />
          </fieldset>

          <fieldset>
            <legend>Payment</legend>
            <Field
              id="pay-head"
              label="Payment for"
              required
              value={paymentHead}
              onChange={(e) => setPaymentHead(e.target.value)}
            />
            <div className="chips" role="group" aria-label="Common payment types">
              {PRESET_PAYMENT_HEADS.map((head) => (
                <button
                  key={head}
                  type="button"
                  aria-pressed={paymentHead === head}
                  onClick={() => {
                    setPaymentHead(head)
                    if (selectedWoId) setTransactionNote(noteFor(head))
                  }}
                >
                  {head}
                </button>
              ))}
            </div>

            <div className="form-row">
              <Field id="pay-amount" label="Amount in BDT" type="number" inputMode="numeric" required value={amount} onChange={(e) => handleAmountChange(e.target.value)} />
              <Field id="pct-helper" label="Share of contract, %" type="number" step="0.1" inputMode="decimal" value={percentHelper} onChange={(e) => handlePercentHelperChange(e.target.value)} />
            </div>
            {totalContractValue > 0 && (
              <div className="chips" role="group" aria-label="Common amounts">
                {[
                  [10, '10% Advance'],
                  [20, '20% Advance'],
                  [25, '25% Advance'],
                  [50, '50% Milestone'],
                ].map(([percent, label]) => {
                  const value = Math.round((totalContractValue * percent) / 100)
                  return (
                    <button key={percent} type="button" onClick={() => applyQuickPill(value, label)}>
                      {percent}%, {formatCurrencyBDT(value)}
                    </button>
                  )
                })}
                {currentBalanceDue > 0 && (
                  <button type="button" onClick={() => applyQuickPill(currentBalanceDue, 'Full Remaining Balance')}>
                    All that is due, {formatCurrencyBDT(currentBalanceDue)}
                  </button>
                )}
              </div>
            )}

            <div className="form-row">
              <Field id="pay-mode" label="Paid by" as="select" value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)}>
                <option value="Cash">Cash</option>
                <option value="Bank Wire">Bank transfer</option>
                <option value="Account Payee Cheque">Account payee cheque</option>
                <option value="bKash / MFS">bKash, Nagad or other MFS</option>
              </Field>
              <Field id="pay-date" label="Payment date" type="date" required value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)} />
            </div>
            <Field
              id="tx-note"
              label="Details printed on the receipt"
              as="textarea"
              rows="3"
              placeholder="Cheque number, transaction ID or milestone"
              value={transactionNote}
              onChange={(e) => setTransactionNote(e.target.value)}
            />

            <dl className="sums">
              <div><dt>Contract value</dt><dd>{formatCurrencyBDT(totalContractValue)}</dd></div>
              <div><dt>Paid before</dt><dd>{formatCurrencyBDT(previouslyReceived)}</dd></div>
              <div><dt>This payment</dt><dd>{formatCurrencyBDT(amountNum)}</dd></div>
              <div className="is-total"><dt>Still due after this</dt><dd>{formatCurrencyBDT(balanceAfterThisPayment)}</dd></div>
            </dl>
          </fieldset>

          <fieldset>
            <legend>Signature</legend>
            <div className="form-row">
              <Field id="sign-name" label="Signed by" required value={signatoryName} onChange={(e) => setSignatoryName(e.target.value)} />
              <Field id="sign-role" label="Title" required value={signatoryRole} onChange={(e) => setSignatoryRole(e.target.value)} />
            </div>

            <div className="tabs" role="group" aria-label="How to sign">
              {[
                ['upload', 'Image'],
                ['draw', 'Draw'],
                ['seal', 'Typed name'],
              ].map(([mode, label]) => (
                <button key={mode} type="button" aria-pressed={signatureMode === mode} onClick={() => setSignatureMode(mode)}>
                  {label}
                </button>
              ))}
            </div>

            {signatureMode === 'draw' && (
              <div className="sign-pad">
                <canvas
                  ref={canvasRef}
                  aria-label="Signature pad"
                  onPointerDown={startDrawing}
                  onPointerMove={draw}
                  onPointerUp={stopDrawing}
                  onPointerCancel={stopDrawing}
                />
                <div>
                  <p className="sub">{busy || 'Sign with a finger, pen or mouse'}</p>
                  <button type="button" className="button button-secondary button-sm" onClick={clearCanvas}>Clear</button>
                </div>
              </div>
            )}
            {signatureMode === 'upload' && (
              <ImageUpload
                id="sig-upload-input"
                label="signature"
                src={signature}
                fallbackSrc={signatureDataUrl}
                stats={signatureStats}
                busy={busy}
                onPick={handleSignatureUpload}
                onRemove={() => {
                  setSignatureUrl('')
                  setSignatureDataUrl('')
                  setSignatureStats(null)
                }}
              />
            )}
            {!signature && <p className="sub">Without an image, the receipt prints the name {signatoryName} in its place</p>}
            {signature && signatureMode === 'seal' && <p className="sub">An image is attached and will be printed. Remove it under Image to print the name.</p>}
          </fieldset>

          <div className="form-end">
            <button type="submit" className="button button-primary button-lg" disabled={isSaving || Boolean(busy)}>
              {busy || (isSaving ? 'Saving' : `Approve ${formatCurrencyBDT(amountNum)}`)}
            </button>
            <button
              type="button"
              className="button button-secondary button-lg"
              disabled={isSaving || Boolean(busy)}
              onClick={(e) => handleSaveReceipt(e, 'pending_approval')}
            >
              Save as draft
            </button>
          </div>
        </form>

        <aside aria-label="Receipt preview">
          <div className="paper slip">
            <div className="slip-head">
              <div>
                <p className="muted">Payment receipt</p>
                <p className="ref">{number}</p>
                <p>{formatDate(paymentDate)}</p>
              </div>
              {previewQr && <img src={previewQr} alt="QR code for the public page" width="72" height="72" />}
            </div>
            <div>
              <p className="muted">Received from</p>
              <p className="slip-client">{clientName || 'Client'}</p>
            </div>
            <div>
              <p className="amount">{formatCurrencyBDT(amountNum)}</p>
              <p className="muted">{amountWords}</p>
            </div>
            <dl className="facts">
              <div><dt>For</dt><dd>{paymentHead || '-'}</dd></div>
              <div><dt>Project</dt><dd>{projectName || '-'}</dd></div>
              <div><dt>Work order</dt><dd className="ref">{selectedWo?.workOrderRef || selectedWoId || 'None'}</dd></div>
              <div><dt>Paid by</dt><dd>{paymentMode}</dd></div>
              <div><dt>Still due</dt><dd>{formatCurrencyBDT(balanceAfterThisPayment)}</dd></div>
            </dl>
            <div>
              {signature && (
                <img
                  className="signature"
                  src={signature}
                  alt="Signature"
                  onError={(e) => {
                    if (signatureDataUrl && e.currentTarget.src !== signatureDataUrl) e.currentTarget.src = signatureDataUrl
                  }}
                />
              )}
              <p>{signatoryName}</p>
              <p className="muted">{signatoryRole}</p>
            </div>
            <Status value={receiptStatus} />
          </div>
        </aside>
      </div>
    </>
  )
}
