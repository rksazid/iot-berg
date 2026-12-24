import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { workOrderStore } from '../../lib/workOrderStore'
import { formatCurrencyBDT } from '../../lib/numberToWords'
import { formatDate } from '../../lib/formatDate'
import { useAuth } from '../../context/AuthContext'
import { Icon } from '../../components/ui/Icon'
import { IconButton, PageHead, ReceiptActions, Search, Status, Table } from '../../components/admin/ui'

export function ReceiptsPage() {
  const { hasRole } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [receipts, setReceipts] = useState([])
  const [searchQuery, setSearchQuery] = useState('')

  const justIssuedId = searchParams.get('issued')
  const approvedId = searchParams.get('approved')
  const savedId = searchParams.get('saved')

  useEffect(() => {
    loadReceipts()
    workOrderStore.syncFromCloud().then(({ receipts: synced }) => {
      if (Array.isArray(synced)) setReceipts(synced)
    })
  }, [])

  const loadReceipts = () => {
    setReceipts(workOrderStore.getReceipts())
  }

  const handleDelete = async (id) => {
    if (confirm(`Delete receipt ${id}?`)) {
      try {
        await workOrderStore.deleteReceiptAsync(id)
      } catch (err) {
        alert(`Receipt not deleted: ${err.message}`)
      }
      loadReceipts()
    }
  }

  const filteredReceipts = receipts.filter((r) => {
    const q = searchQuery.toLowerCase()
    return (
      r.id.toLowerCase().includes(q) ||
      (r.receiptNumber && r.receiptNumber.toLowerCase().includes(q)) ||
      r.clientName.toLowerCase().includes(q) ||
      r.projectName.toLowerCase().includes(q)
    )
  })

  const pendingReceipt = receipts.find((r) => r.status === 'pending_approval')

  const doneId = approvedId || justIssuedId

  return (
    <>
      <PageHead
        title="Receipts"
        actions={
          hasRole(['admin', 'manager']) && (
            <Link to="/admin/receipts/new" className="button button-primary"><Icon name="plus" />New receipt</Link>
          )
        }
      />

      {(doneId || savedId) && (
        <div className={`notice ${doneId ? 'is-good' : 'is-wait'}`} role="status">
          <p>
            {doneId
              ? `Receipt ${doneId} is approved. Its public page and PDF are ready.`
              : `Draft ${savedId} is saved. It still needs a signature and approval.`}
          </p>
          <IconButton icon="close" label="Dismiss" onClick={() => setSearchParams({})} />
        </div>
      )}

      {pendingReceipt && !savedId && !approvedId && (
        <div className="notice is-wait">
          <p>
            {pendingReceipt.receiptNumber || pendingReceipt.id} for {pendingReceipt.clientName},{' '}
            {formatCurrencyBDT(pendingReceipt.amount)}, is waiting for your signature
          </p>
          <Link to={`/admin/receipts/${encodeURIComponent(pendingReceipt.id)}/edit`} className="button button-secondary button-sm">
            Review and sign
          </Link>
        </div>
      )}

      <Search
        label="Search number, client or project"
        value={searchQuery}
        onChange={setSearchQuery}
        count={`${filteredReceipts.length} of ${receipts.length}`}
      />

      <Table
        label="Receipts"
        rows={filteredReceipts}
        empty={receipts.length ? 'No receipt matches this search' : 'No receipts yet'}
        columns={[
          {
            head: 'Receipt',
            className: 'is-lead',
            cell: (rec) => (
              <>
                <span className="ref strong">{rec.receiptNumber || rec.id}</span>
                <span className="sub">{formatDate(rec.receiptDate || rec.paymentDate)}</span>
              </>
            ),
          },
          {
            head: 'Client',
            cell: (rec) => (
              <>
                <span>{rec.clientName}</span>
                {rec.clientContactPerson && <span className="sub">{rec.clientContactPerson}</span>}
              </>
            ),
          },
          {
            head: 'Work order',
            cell: (rec) => (
              <>
                <span>{rec.projectName}</span>
                <span className="sub ref">{rec.workOrderRef || rec.workOrderId || 'No work order'}</span>
              </>
            ),
          },
          {
            head: 'Amount',
            className: 'is-num',
            cell: (rec) => (
              <>
                <span className="num strong">{formatCurrencyBDT(rec.amount)}</span>
                <span className="sub">{rec.paymentHead || rec.paymentCategory || 'Payment'}, {rec.paymentMode}</span>
              </>
            ),
          },
          {
            head: 'Status',
            cell: (rec) => (
              <>
                <Status value={rec.status} />
                <span className="sub">
                  {rec.signatureUrl || rec.signatureDataUrl ? 'Signed by' : 'Signatory'} {rec.signatoryName}
                </span>
              </>
            ),
          },
          {
            head: 'Actions',
            className: 'is-actions',
            cell: (rec) => <ReceiptActions receipt={rec} onDelete={hasRole(['admin']) ? () => handleDelete(rec.id) : undefined} />,
          },
        ]}
      />
    </>
  )
}
