import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../ui/Icon'
import { downloadReceipt } from '../../lib/downloadPdf'
import { formatCurrencyBDT } from '../../lib/numberToWords'

export function PageHead({ title, children, actions }) {
  return (
    <header className="admin-head">
      <div>
        <h1>{title}</h1>
        {children && <p>{children}</p>}
      </div>
      {actions && <div className="admin-actions">{actions}</div>}
    </header>
  )
}

/** A label, its control and an optional hint. `as` picks the control. */
export function Field({ label, hint, as: Control = 'input', id, className = '', ...props }) {
  return (
    <div className={`field ${className}`}>
      <label htmlFor={id}>{label}</label>
      <Control id={id} className="control" aria-describedby={hint ? `${id}-hint` : undefined} {...props} />
      {hint && <p className="field-hint" id={`${id}-hint`}>{hint}</p>}
    </div>
  )
}

const TONES = {
  active: ['good', 'Active'],
  in_progress: ['good', 'In progress'],
  completed: ['done', 'Completed'],
  on_hold: ['wait', 'On hold'],
  pending_approval: ['wait', 'Needs signature'],
  verified: ['good', 'Approved'],
  revoked: ['bad', 'Revoked'],
  issued: ['good', 'Issued'],
  probation: ['wait', 'Probation'],
  onboarding: ['wait', 'Onboarding'],
  former: ['done', 'Former'],
  shown: ['good', 'Shown'],
  hidden: ['done', 'Hidden'],
}

export function Status({ value }) {
  const [tone, label] = TONES[value] || ['done', value || 'Unknown']
  return <span className={`status-dot is-${tone}`}>{label}</span>
}

export function Search({ label, value, onChange, count }) {
  return (
    <div className="search">
      <Icon name="search" />
      <input type="search" className="control" aria-label={label} placeholder={label} value={value} onChange={(e) => onChange(e.target.value)} />
      <span className="search-count" role="status">{count}</span>
    </div>
  )
}

/**
 * Columns are { head, cell(row), className }. When the table's own space gets
 * narrow each row becomes a card, so nothing has to scroll sideways. The roles
 * keep it a table for screen readers after the display change.
 */
export function Table({ label, columns, rows, empty, compact }) {
  if (rows.length === 0) return <div className="table-empty">{empty}</div>
  return (
    <div className={`table-wrap${compact ? ' is-compact' : ''}`}>
      <table className="table" role="table" aria-label={label}>
        <thead role="rowgroup">
          <tr role="row">
            {columns.map((column) => (
              <th key={column.head} role="columnheader" scope="col" className={column.className}>
                {column.head === 'Actions' ? <span className="sr-only">Actions</span> : column.head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {rows.map((row) => (
            <tr key={row.id} role="row">
              {columns.map((column) => (
                <td key={column.head} role="cell" className={column.className} data-label={column.head}>
                  <div>{column.cell(row)}</div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Native dialog: it traps focus, closes on Esc and gives focus back. */
export function Dialog({ title, sub, onClose, children, narrow }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={ref}
      className={`dialog${narrow ? ' is-narrow' : ''}`}
      aria-labelledby="dialog-title"
      onCancel={(e) => {
        // A file picker inside the dialog also sends cancel, and it bubbles.
        if (e.target !== ref.current) return
        e.preventDefault()
        onClose()
      }}
      onMouseDown={(e) => e.target === ref.current && onClose()}
    >
      <div className="dialog-body">
        <header className="dialog-head">
          <div>
            <h2 id="dialog-title">{title}</h2>
            {sub && <p>{sub}</p>}
          </div>
          <IconButton icon="close" label="Close" onClick={onClose} />
        </header>
        {children}
      </div>
    </dialog>
  )
}

export function IconButton({ icon, label, danger, to, ...props }) {
  const shared = { className: `icon-button${danger ? ' is-danger' : ''}`, 'aria-label': label, title: label, ...props }
  if (to) return <Link to={to} {...shared}><Icon name={icon} /></Link>
  return <button type="button" {...shared}><Icon name={icon} /></button>
}

/** Copies a link and shows a tick for two seconds. */
export function CopyLink({ path, label }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    const url = `${window.location.origin}${path}`
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      prompt('Copy this link:', url)
    }
  }
  return <IconButton icon={copied ? 'check' : 'copy'} label={copied ? 'Copied' : label} onClick={copy} />
}

/** A PDF button that shows it is working. `run` does the download. */
export function PdfButton({ run }) {
  const [busy, setBusy] = useState(false)
  const start = async () => {
    setBusy(true)
    try {
      await run()
    } catch (err) {
      console.error('PDF failed:', err)
      alert(`The PDF was not made: ${err.message}`)
    } finally {
      setBusy(false)
    }
  }
  return (
    <button type="button" className="button button-secondary button-sm" onClick={start} disabled={busy}>
      {busy ? <span className="spinner" /> : <Icon name="download" />}
      PDF
    </button>
  )
}

export function ReceiptActions({ receipt, onEdit = true, onDelete }) {
  const edit = `/admin/receipts/${encodeURIComponent(receipt.id)}/edit`
  const verify = `/verify/${encodeURIComponent(receipt.id)}`
  const pending = receipt.status === 'pending_approval'
  return (
    <div className="row-actions">
      {onEdit && pending && <Link to={edit} className="button button-primary button-sm">Sign</Link>}
      <PdfButton run={() => downloadReceipt(receipt)} />
      {onEdit && !pending && <IconButton icon="pen" label="Edit receipt" to={edit} />}
      <IconButton icon="arrowUpRight" label="Open the public page" to={verify} target="_blank" rel="noopener noreferrer" />
      <CopyLink path={verify} label="Copy the public link" />
      {onDelete && <IconButton icon="trash" label="Delete receipt" danger onClick={onDelete} />}
    </div>
  )
}

/** Paid so far against the contract, as a small waterline. */
export function Paid({ received, due, total }) {
  const share = total > 0 ? Math.min(100, (received / total) * 100) : 0
  return (
    <div className="paid">
      <span className="num">{formatCurrencyBDT(received)}</span>
      <span className="paid-line" aria-hidden="true"><span style={{ width: `${share}%` }} /></span>
      <span className="sub">{due > 0 ? `${formatCurrencyBDT(due)} due` : 'Paid in full'}</span>
    </div>
  )
}

/** Picks an image, shows it, and lets it be removed. */
export function ImageUpload({ id, label, src, fallbackSrc, stats, busy, onPick, onRemove }) {
  return (
    <div className="upload">
      <input
        type="file"
        id={id}
        className="sr-only"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        onChange={onPick}
      />
      <label htmlFor={id} className="upload-drop">
        <Icon name="upload" size={20} />
        <span>{busy || (src ? `Replace the ${label}` : `Choose the ${label}`)}</span>
        <span className="sub">PNG, JPG, WebP or SVG</span>
      </label>
      {src && (
        <div className="upload-file">
          <img
            src={src}
            alt={`Current ${label}`}
            onError={(e) => {
              if (fallbackSrc && e.currentTarget.src !== fallbackSrc) e.currentTarget.src = fallbackSrc
            }}
          />
          {stats && <span className="sub">{stats.optimizedSize} KB, {stats.reduction}% smaller</span>}
          <IconButton icon="close" label={`Remove the ${label}`} onClick={onRemove} />
        </div>
      )}
    </div>
  )
}
