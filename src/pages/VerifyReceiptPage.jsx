import { useState, useEffect } from 'react'
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom'
import { verifyDocument } from '../lib/verifyDocument'
import { formatCurrencyBDT } from '../lib/numberToWords'
import { generateQrDataUrl } from '../lib/qrCode'
import { compileReceiptHtml } from '../lib/receiptPdfCompiler'
import { compileEmployeeDocumentHtml } from '../lib/appointmentLetterCompiler'
import { generatePdf } from '../lib/pdfClient'
import { Icon } from '../components/ui/Icon'

const money = (value) => (value == null ? '-' : formatCurrencyBDT(value))

export function VerifyReceiptPage() {
  const { receiptId } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const docQuery = searchParams.get('doc') || searchParams.get('ref') || null
  const activeId = docQuery || receiptId || null

  const [lookupInput, setLookupInput] = useState('')
  const [result, setResult] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const [qrCodeUrl, setQrCodeUrl] = useState('')
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false)
  const [pdfError, setPdfError] = useState(null)

  useEffect(() => {
    let active = true
    setResult(null)
    setQrCodeUrl('')
    setPdfError(null)
    if (activeId) {
      verifyDocument(activeId).then((next) => {
        if (active) setResult({ ...next, id: activeId })
      })
      generateQrDataUrl(window.location.href, { width: 140, margin: 1 }).then((qr) => {
        if (active) setQrCodeUrl(qr)
      })
    }
    return () => {
      active = false
    }
  }, [activeId, attempt])

  // A result for the previous number must not show under a new one.
  const current = result?.id === activeId ? result : null
  const hasDetails = current?.verdict === 'genuine' || current?.verdict === 'pending'
  const receipt = hasDetails && current.kind === 'receipt' ? current.record : null
  const employeeDoc = hasDetails && current.kind === 'letter' ? current.record : null

  const handleLookupSubmit = (e) => {
    e.preventDefault()
    const clean = lookupInput.trim()
    if (!clean) return
    navigate(`/verify/${encodeURIComponent(clean)}`)
  }

  const handleDownloadPdf = async () => {
    if (!receipt) return
    setIsGeneratingPdf(true)
    setPdfError(null)

    try {
      const htmlPayload = await compileReceiptHtml(receipt, window.location.origin)
      const result = await generatePdf({
        endpointMode: 'auto',
        apiPath: 'html-to-pdf',
        payload: {
          html: htmlPayload,
          format: 'A4',
          printBackground: true,
          margin: { top: '8mm', right: '10mm', bottom: '8mm', left: '10mm' },
        },
      })

      // Trigger download
      const url = URL.createObjectURL(result.blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `Receipt-${receipt.receiptNumber || receipt.id}.pdf`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error('PDF generation failed:', err)
      setPdfError(err.message || 'The PDF could not be made. Try again in a minute.')
    } finally {
      setIsGeneratingPdf(false)
    }
  }

  const handleDownloadDocPdf = async () => {
    if (!employeeDoc) return
    setIsGeneratingPdf(true)
    setPdfError(null)

    try {
      const htmlPayload = await compileEmployeeDocumentHtml(employeeDoc, window.location.origin)
      const result = await generatePdf({
        endpointMode: 'auto',
        apiPath: 'html-to-pdf',
        payload: {
          html: htmlPayload,
          format: 'A4',
          printBackground: true,
          margin: { top: '8mm', right: '10mm', bottom: '8mm', left: '10mm' },
        },
      })

      const url = URL.createObjectURL(result.blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${employeeDoc.documentType === 'internship_agreement' ? 'Internship-Agreement' : 'Appointment-Letter'}-${(employeeDoc.candidateName || 'Candidate').replace(/\s+/g, '_')}-${employeeDoc.documentRef || employeeDoc.id}.pdf`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Document PDF generation failed:', err)
      setPdfError(err.message || 'The PDF could not be made. Try again in a minute.')
    } finally {
      setIsGeneratingPdf(false)
    }
  }

  const handlePrint = () => {
    window.print()
  }

  // Lookup form (/verify without an ID or ?doc=)
  if (!activeId) {
    return (
      <div className="page page-verify">
        <header className="page-head">
          <h1>Verify a receipt or letter</h1>
          <p>Type the number printed on the document, or scan its QR code with your phone.</p>
        </header>
        <form onSubmit={handleLookupSubmit} className="lookup">
          <label htmlFor="lookup-number">Document number</label>
          <div className="lookup-row">
            <input
              id="lookup-number"
              type="text"
              className="text-input"
              placeholder="IB-REC-0000-AB12"
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              required
            />
            <button type="submit" className="button button-primary">Verify</button>
          </div>
          <p className="muted">Receipts start with IB-REC, appointment letters with IB-APP</p>
        </form>
        <p className="lookup-staff">
          <span className="muted">For staff</span>
          <Link className="text-link" to="/admin/receipts">Receipts</Link>
          <Link className="text-link" to="/admin/employees">Employees</Link>
        </p>
      </div>
    )
  }

  if (!current) {
    return (
      <div className="page page-verify">
        <header className="page-head" role="status">
          <h1>Checking the number</h1>
          <p>Looking up <code>{activeId}</code></p>
          <span className="spinner" />
        </header>
      </div>
    )
  }

  const downloadLabel = isGeneratingPdf ? 'Making the PDF…' : 'Download PDF'

  // Employee document
  if (employeeDoc) {
    const isInternDoc = employeeDoc.documentType === 'internship_agreement'

    return (
      <div className="page page-verify">
        <header className="verdict">
          <Icon name="shield" size={24} />
          <div>
            <h1>{isInternDoc ? 'This internship agreement is genuine' : 'This appointment letter is genuine'}</h1>
            <p>It matches the record IoT-Berg holds under <code>{employeeDoc.documentRef || employeeDoc.id}</code></p>
          </div>
        </header>

        <section className="paper">
          <div className="paper-head">
            <div>
              <h2>{employeeDoc.candidateName}</h2>
              <p>{employeeDoc.designation}, {employeeDoc.department}</p>
            </div>
            {qrCodeUrl && <img src={qrCodeUrl} alt="QR code that opens this page" width="88" height="88" />}
          </div>

          <dl className="facts">
            <div>
              <dt>{isInternDoc ? 'Monthly stipend' : 'Gross monthly salary'}</dt>
              <dd>{formatCurrencyBDT(employeeDoc.salaryBDT)}</dd>
            </div>
            <div>
              <dt>Issued</dt>
              <dd>{employeeDoc.issueDate || '-'}</dd>
            </div>
            <div>
              <dt>Joining date</dt>
              <dd>{employeeDoc.effectiveDate || employeeDoc.joiningDate || '-'}</dd>
            </div>
            <div>
              <dt>Probation</dt>
              <dd>{employeeDoc.probationMonths || 3} months</dd>
            </div>
            <div>
              <dt>Signed by</dt>
              <dd>
                {employeeDoc.signatoryName || 'MD. Rezaul Karim'}, {employeeDoc.signatoryRole || 'Project Manager & Team Lead'}
              </dd>
            </div>
          </dl>
        </section>

        {pdfError && <p className="status-message status-error" role="alert">{pdfError}</p>}

        <div className="actions no-print">
          <button type="button" className="button button-primary" onClick={handleDownloadDocPdf} disabled={isGeneratingPdf}>
            {isGeneratingPdf ? <span className="spinner-white" /> : <Icon name="download" />}
            {downloadLabel}
          </button>
          <button type="button" className="button button-secondary" onClick={handlePrint}>
            <Icon name="print" />
            Print
          </button>
          <Link to="/verify" className="text-link">Verify another</Link>
        </div>
      </div>
    )
  }

  if (!receipt) {
    const isMissing = current.verdict === 'missing'
    return (
      <div className="page page-verify">
        <header className="page-head" role="status">
          <h1>{isMissing ? 'No document with this number' : 'We could not verify this document'}</h1>
          <p>
            {isMissing && (
              <>We have no record of <code>{activeId}</code>. Check it against the printed copy, including the dashes.</>
            )}
            {current.verdict === 'unreachable' && (
              <>The registry did not answer, so we cannot say if <code>{activeId}</code> is genuine. Try again in a minute.</>
            )}
            {current.verdict === 'unconfirmed' && (
              <>There is a record for <code>{activeId}</code>, but it is not marked as approved. Contact IoT-Berg before you rely on it.</>
            )}
          </p>
          <div className="actions">
            {current.verdict === 'unreachable' && (
              <button type="button" className="button button-primary" onClick={() => setAttempt((n) => n + 1)}>
                Try again
              </button>
            )}
            <Link to="/verify" className={isMissing ? 'button button-primary' : 'text-link'}>Try another number</Link>
            <Link to="/" className="text-link">Go to the home page</Link>
          </div>
        </header>
      </div>
    )
  }

  const isPending = current.verdict === 'pending'
  const signature = receipt.signatureUrl || receipt.signatureDataUrl
  const signatoryName = receipt.signatoryName || 'MD. Rezaul Karim'
  const hasAddons = receipt.totalAdditionalCharges > 0 || receipt.serverCharge > 0 || receipt.maintenanceCharge > 0

  return (
    <div className="page page-verify">
      <header className={`verdict${isPending ? ' is-pending' : ''}`}>
        <Icon name={isPending ? 'clock' : 'shield'} size={24} />
        <div>
          <h1>{isPending ? 'This receipt is not approved yet' : 'This receipt is genuine'}</h1>
          <p>
            {isPending
              ? 'It is still being reviewed and has no authorized signature.'
              : <>It matches the record IoT-Berg holds under <code>{receipt.receiptNumber || receipt.id}</code></>}
          </p>
          {isPending && (
            <Link to={`/admin/receipts/${encodeURIComponent(receipt.id)}/edit`} className="text-link no-print">
              <Icon name="pen" />
              Review and sign as admin
            </Link>
          )}
        </div>
      </header>

      <div className="receipt-layout">
        <section className="paper">
          <div className="paper-head">
            <div>
              <p className="muted">Received from</p>
              <h2>{receipt.clientName}</h2>
              {receipt.clientContactPerson && <p>{receipt.clientContactPerson}</p>}
              {receipt.clientEmail && <p>{receipt.clientEmail}</p>}
            </div>
            <div className="paper-number">
              <p className="muted">Payment receipt</p>
              <code>{receipt.receiptNumber || receipt.id}</code>
              <p>{receipt.receiptDate || receipt.paymentDate}</p>
            </div>
          </div>

          <div className="paper-amount">
            <p className="muted">Amount received</p>
            <p className="amount">{formatCurrencyBDT(receipt.amount)}</p>
            <p>{receipt.amountInWords}</p>
          </div>

          <dl className="facts">
            <div>
              <dt>Paid by</dt>
              <dd>{receipt.paymentMode}</dd>
            </div>
            <div>
              <dt>For</dt>
              <dd>{receipt.paymentHead || receipt.paymentCategory || '-'}</dd>
            </div>
            {receipt.paymentHead && receipt.paymentCategory && receipt.paymentHead !== receipt.paymentCategory && (
              <div>
                <dt>Category</dt>
                <dd>{receipt.paymentCategory}</dd>
              </div>
            )}
            <div>
              <dt>Work order</dt>
              <dd>{receipt.workOrderRef || receipt.workOrderId || 'Contract attached'}</dd>
            </div>
            <div>
              <dt>Work order total</dt>
              <dd>{receipt.totalContractValue ? formatCurrencyBDT(receipt.totalContractValue) : '-'}</dd>
            </div>
            <div>
              <dt>Still to pay</dt>
              <dd>{money(receipt.balanceRemaining)}</dd>
            </div>
            <div>
              <dt>Project</dt>
              <dd>
                {receipt.projectName}
                {receipt.transactionNote && <span className="muted">{receipt.transactionNote}</span>}
              </dd>
            </div>
          </dl>

          {hasAddons && (
            <div className="paper-addons">
              <h3>How the total is made up</h3>
              <dl className="facts">
                <div>
                  <dt>Software work</dt>
                  <dd>
                    {formatCurrencyBDT(
                      receipt.coreContractValue ?? receipt.totalContractValue - (receipt.totalAdditionalCharges ?? 0),
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Server, 1 year</dt>
                  <dd>{formatCurrencyBDT(receipt.serverCharge ?? 0)}</dd>
                </div>
                <div>
                  <dt>Maintenance, 1 year</dt>
                  <dd>
                    {(receipt.maintenanceCharge ?? 0) === 0
                      ? 'Included in the yearly fee'
                      : formatCurrencyBDT(receipt.maintenanceCharge)}
                  </dd>
                </div>
                <div>
                  <dt>Add-ons in total</dt>
                  <dd>{formatCurrencyBDT(receipt.totalAdditionalCharges ?? 0)}</dd>
                </div>
              </dl>
              <p className="muted">Server and maintenance fees are billed separately from the software work.</p>
            </div>
          )}

          <div className="paper-sign">
            <div>
              {signature ? (
                <img
                  src={signature}
                  alt={`Signature of ${signatoryName}`}
                  className="signature"
                  onError={(e) => {
                    if (receipt.signatureDataUrl && e.currentTarget.src !== receipt.signatureDataUrl) {
                      e.currentTarget.src = receipt.signatureDataUrl
                    }
                  }}
                />
              ) : (
                <p className="muted">{isPending ? 'Not signed yet' : 'Signed digitally'}</p>
              )}
              <p>{signatoryName}</p>
              <p className="muted">{receipt.signatoryRole || 'Project Manager & Team Lead'}, {receipt.signatoryCompany || 'IoT-Berg Engineering'}</p>
            </div>
            {qrCodeUrl && <img src={qrCodeUrl} alt="QR code that opens this page" width="88" height="88" />}
          </div>

          <p className="paper-hash">
            <span className="muted">Fingerprint</span> <code>{receipt.verificationHash || 'ib_verified_sha256'}</code>
          </p>
        </section>

        <aside className="receipt-side no-print">
          {pdfError && <p className="status-message status-error" role="alert">{pdfError}</p>}
          <button type="button" className="button button-primary button-full" onClick={handleDownloadPdf} disabled={isGeneratingPdf}>
            {isGeneratingPdf ? <span className="spinner-white" /> : <Icon name="download" />}
            {downloadLabel}
          </button>
          <button type="button" className="button button-secondary button-full" onClick={handlePrint}>
            <Icon name="print" />
            Print
          </button>
          <p>If a paper copy says anything different from this page, treat the paper copy as invalid.</p>
          <p className="muted">
            Questions? Contact{' '}
            <a className="text-link" href="https://rksazid.github.io/" target="_blank" rel="noopener noreferrer">
              MD. Rezaul Karim
            </a>{' '}
            at rksazid@gmail.com
          </p>
        </aside>
      </div>
    </div>
  )
}
