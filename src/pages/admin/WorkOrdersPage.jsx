import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { workOrderStore, generateWorkOrderRef } from '../../lib/workOrderStore'
import { formatCurrencyBDT } from '../../lib/numberToWords'
import { formatDate } from '../../lib/formatDate'
import { useAuth } from '../../context/AuthContext'
import { Icon } from '../../components/ui/Icon'
import { Dialog, Field, IconButton, PageHead, Paid, ReceiptActions, Search, Status, Table } from '../../components/admin/ui'

const yearlyCharges = (wo) =>
  [
    ['Hosting', wo.serverCharge],
    ['Maintenance', wo.maintenanceCharge],
    ['Other', wo.otherAdditionalCharge],
  ].filter(([, value]) => Number(value) > 0)

export function WorkOrdersPage() {
  const { hasRole } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [workOrders, setWorkOrders] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingOrder, setEditingOrder] = useState(null)
  const [selectedWoForPayments, setSelectedWoForPayments] = useState(null)

  // Work Order Form State (Strictly Work Order scope - no forced advance fields)
  const [formData, setFormData] = useState({
    id: '',
    clientPoRef: '',
    clientName: '',
    clientContactPerson: '',
    clientEmail: '',
    clientPhone: '',
    clientAddress: '',
    projectName: '',
    projectScope: '',
    coreContractValue: '450000',
    serverCharge: '30000',
    serverPeriod: '1 Year',
    maintenanceCharge: '0',
    maintenancePeriod: '1 Year',
    otherAdditionalCharge: '0',
    otherAdditionalNote: 'Yearly Server Charge & Maintenance Fee',
    contractValue: '480000',
    status: 'active',
    orderDate: new Date().toISOString().split('T')[0],
    deliveryDate: '',
    notes: '',
  })

  useEffect(() => {
    loadOrders()
    workOrderStore.syncFromCloud().then(() => loadOrders())
    if (searchParams.get('action') === 'new') {
      handleOpenCreate()
    }
  }, [searchParams])

  const loadOrders = () => {
    const orders = workOrderStore.getWorkOrders()
    setWorkOrders(orders)
    if (selectedWoForPayments) {
      const refreshed = orders.find((o) => o.id === selectedWoForPayments.id)
      setSelectedWoForPayments(refreshed || null)
    }
  }

  const handleOpenCreate = () => {
    setEditingOrder(null)
    const freshId = generateWorkOrderRef(workOrderStore.getWorkOrders().map((w) => w.id))
    setFormData({
      id: freshId,
      clientPoRef: '',
      clientName: '',
      clientContactPerson: '',
      clientEmail: '',
      clientPhone: '',
      clientAddress: '',
      projectName: '',
      projectScope: '',
      coreContractValue: '450000',
      serverCharge: '30000',
      serverPeriod: '1 Year',
      maintenanceCharge: '0',
      maintenancePeriod: '1 Year',
      otherAdditionalCharge: '0',
      otherAdditionalNote: 'Yearly Server Charge & Maintenance Fee',
      contractValue: '480000',
      status: 'active',
      orderDate: new Date().toISOString().split('T')[0],
      deliveryDate: '',
      notes: '',
    })
    setShowModal(true)
  }

  const handleOpenEdit = (wo) => {
    setEditingOrder(wo)
    const core =
      wo.coreContractValue != null
        ? String(wo.coreContractValue)
        : String(Math.max(0, (wo.contractValue || 450000) - (wo.totalAdditionalCharges || 100000)))
    setFormData({
      id: wo.id,
      clientPoRef: wo.clientPoRef || '',
      clientName: wo.clientName,
      clientContactPerson: wo.clientContactPerson || '',
      clientEmail: wo.clientEmail || '',
      clientPhone: wo.clientPhone || '',
      clientAddress: wo.clientAddress || '',
      projectName: wo.projectName,
      projectScope: wo.projectScope || '',
      coreContractValue: core,
      serverCharge: String(wo.serverCharge != null ? wo.serverCharge : 60000),
      serverPeriod: wo.serverPeriod || '1 Year',
      maintenanceCharge: String(wo.maintenanceCharge != null ? wo.maintenanceCharge : 40000),
      maintenancePeriod: wo.maintenancePeriod || '1 Year',
      otherAdditionalCharge: String(wo.otherAdditionalCharge || 0),
      otherAdditionalNote: wo.otherAdditionalNote || '',
      contractValue: String(wo.contractValue),
      status: wo.status,
      orderDate: wo.orderDate || '',
      deliveryDate: wo.deliveryDate || '',
      notes: wo.notes || '',
    })
    setShowModal(true)
  }

  const calculatedAddons =
    (Number(formData.serverCharge) || 0) +
    (Number(formData.maintenanceCharge) || 0) +
    (Number(formData.otherAdditionalCharge) || 0)
  const calculatedGrandTotal = (Number(formData.coreContractValue) || 0) + calculatedAddons

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await workOrderStore.saveWorkOrderAsync({
        ...formData,
        coreContractValue: Number(formData.coreContractValue) || 0,
        serverCharge: Number(formData.serverCharge) || 0,
        maintenanceCharge: Number(formData.maintenanceCharge) || 0,
        otherAdditionalCharge: Number(formData.otherAdditionalCharge) || 0,
        contractValue: calculatedGrandTotal,
        totalAdditionalCharges: calculatedAddons,
      })
    } catch (err) {
      alert(`Work order not saved: ${err.message}`)
      return
    }
    setShowModal(false)
    setSearchParams({})
    loadOrders()
  }

  const handleDelete = async (id) => {
    if (confirm(`Delete work order ${id}?`)) {
      try {
        await workOrderStore.deleteWorkOrderAsync(id)
      } catch (err) {
        alert(`Work order not deleted: ${err.message}`)
      }
      loadOrders()
    }
  }

  const handleDeleteReceiptFromModal = async (receiptId) => {
    if (confirm(`Delete receipt ${receiptId}?`)) {
      try {
        await workOrderStore.deleteReceiptAsync(receiptId)
      } catch (err) {
        alert(`Receipt not deleted: ${err.message}`)
      }
      loadOrders()
    }
  }

  const filteredOrders = workOrders.filter((wo) => {
    const q = searchQuery.toLowerCase()
    return (
      wo.id.toLowerCase().includes(q) ||
      (wo.clientPoRef && wo.clientPoRef.toLowerCase().includes(q)) ||
      wo.clientName.toLowerCase().includes(q) ||
      wo.projectName.toLowerCase().includes(q)
    )
  })

  const canEdit = hasRole(['admin', 'manager'])
  const isAdmin = hasRole(['admin'])
  const newReceiptPath = (wo) => `/admin/receipts/new?workOrderId=${encodeURIComponent(wo.id)}`
  const field = (key) => ({
    value: formData[key],
    onChange: (e) => setFormData({ ...formData, [key]: e.target.value }),
  })

  return (
    <>
      <PageHead
        title="Work orders"
        actions={
          canEdit && (
            <button type="button" className="button button-primary" onClick={handleOpenCreate}><Icon name="plus" />New work order</button>
          )
        }
      />

      <Search
        label="Search client, project or number"
        value={searchQuery}
        onChange={setSearchQuery}
        count={`${filteredOrders.length} of ${workOrders.length}`}
      />

      <Table
        label="Work orders"
        rows={filteredOrders}
        empty={workOrders.length ? 'No work order matches this search' : 'No work orders yet'}
        columns={[
          {
            head: 'Client',
            className: 'is-lead',
            cell: (wo) => (
              <>
                <span className="strong">{wo.clientName}</span>
                <span className="sub ref">{wo.id}</span>
                <span className="sub">
                  {formatDate(wo.orderDate)}
                  {wo.clientContactPerson && `, ${wo.clientContactPerson.split('(')[0].trim()}`}
                </span>
                <Status value={wo.status} />
              </>
            ),
          },
          {
            head: 'Project',
            className: 'is-wide',
            cell: (wo) => (
              <>
                <span>{wo.projectName}</span>
                {wo.projectScope && <span className="sub clamp" title={wo.projectScope}>{wo.projectScope}</span>}
                {wo.clientPoRef && <span className="sub">Client PO <span className="ref">{wo.clientPoRef}</span></span>}
                {wo.pdfDocUrl && (
                  <a className="text-link" href={wo.pdfDocUrl} target="_blank" rel="noopener noreferrer">
                    Signed copy <Icon name="arrowUpRight" />
                  </a>
                )}
              </>
            ),
          },
          {
            head: 'Contract',
            className: 'is-num',
            cell: (wo) => (
              <>
                <span className="num strong">{formatCurrencyBDT(wo.contractValue)}</span>
                {yearlyCharges(wo).map(([label, value]) => (
                  <span className="sub" key={label}>{label} <span className="num">{formatCurrencyBDT(value)}</span></span>
                ))}
              </>
            ),
          },
          {
            head: 'Received',
            cell: (wo) => (
              <>
                <Paid received={wo.totalReceived} due={wo.balanceDue} total={wo.contractValue} />
                <button type="button" className="text-link" onClick={() => setSelectedWoForPayments(wo)}>
                  {wo.paymentsCount === 1 ? '1 payment' : `${wo.paymentsCount || 'No'} payments`}
                </button>
              </>
            ),
          },
          {
            head: 'Actions',
            className: 'is-actions',
            cell: (wo) => (
              <div className="row-actions">
                {canEdit && <Link to={newReceiptPath(wo)} className="button button-secondary button-sm">Add payment</Link>}
                {canEdit && <IconButton icon="pen" label="Edit work order" onClick={() => handleOpenEdit(wo)} />}
                {isAdmin && <IconButton icon="trash" label="Delete work order" danger onClick={() => handleDelete(wo.id)} />}
              </div>
            ),
          },
        ]}
      />

      {showModal && (
        <Dialog
          title={editingOrder ? 'Edit work order' : 'New work order'}
          sub={editingOrder?.id}
          onClose={() => setShowModal(false)}
        >
          <form onSubmit={handleSubmit}>
            <fieldset>
              <legend>Order</legend>
              <div className="form-row is-3">
                <Field id="wo-ref" label="Our number" required {...field('id')} />
                <Field id="client-po-ref" label="Client PO (optional)" {...field('clientPoRef')} />
                <Field id="wo-status" label="Status" as="select" {...field('status')}>
                  <option value="active">Active</option>
                  <option value="in_progress">In progress</option>
                  <option value="completed">Completed</option>
                  <option value="on_hold">On hold</option>
                </Field>
              </div>
              <div className="form-row">
                <Field id="order-date" label="Order date" type="date" required {...field('orderDate')} />
                <Field id="delivery-date" label="Expected delivery" type="date" {...field('deliveryDate')} />
              </div>
            </fieldset>

            <fieldset>
              <legend>Client</legend>
              <div className="form-row">
                <Field id="client-name" label="Company" required {...field('clientName')} />
                <Field id="contact-person" label="Contact person and title" {...field('clientContactPerson')} />
              </div>
              <div className="form-row">
                <Field id="client-email" label="Email" type="email" {...field('clientEmail')} />
                <Field id="client-phone" label="Phone" type="tel" placeholder="+880 1712-345678" {...field('clientPhone')} />
              </div>
              <Field id="client-address" label="Billing address" {...field('clientAddress')} />
            </fieldset>

            <fieldset>
              <legend>Project</legend>
              <Field id="proj-name" label="Title" required {...field('projectName')} />
              <Field id="proj-scope" label="Scope and deliverables" as="textarea" rows="4" {...field('projectScope')} />
            </fieldset>

            <fieldset>
              <legend>Value in BDT</legend>
              <div className="form-row is-3">
                <Field id="core-contract-val" label="Development" type="number" inputMode="numeric" required {...field('coreContractValue')} />
                <Field id="server-charge" label="Hosting, 1 year" type="number" inputMode="numeric" {...field('serverCharge')} />
                <Field id="maint-charge" label="Maintenance, 1 year" type="number" inputMode="numeric" {...field('maintenanceCharge')} />
              </div>
              <dl className="sums">
                <div><dt>Development</dt><dd>{formatCurrencyBDT(formData.coreContractValue)}</dd></div>
                <div><dt>Yearly charges</dt><dd>{formatCurrencyBDT(calculatedAddons)}</dd></div>
                <div className="is-total"><dt>Contract value</dt><dd>{formatCurrencyBDT(calculatedGrandTotal)}</dd></div>
              </dl>
            </fieldset>

            <Field id="notes" label="Notes and terms" as="textarea" rows="3" {...field('notes')} />

            <div className="dialog-actions">
              <button type="button" className="button button-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button type="submit" className="button button-primary">{editingOrder ? 'Save changes' : 'Save work order'}</button>
            </div>
          </form>
        </Dialog>
      )}

      {selectedWoForPayments && (
        <Dialog
          title="Payments"
          sub={`${selectedWoForPayments.clientName}, ${selectedWoForPayments.id}`}
          onClose={() => setSelectedWoForPayments(null)}
        >
          <dl className="sums">
            <div><dt>Contract value</dt><dd>{formatCurrencyBDT(selectedWoForPayments.contractValue)}</dd></div>
            <div><dt>Received</dt><dd>{formatCurrencyBDT(selectedWoForPayments.totalReceived)}</dd></div>
            <div className="is-total"><dt>Still due</dt><dd>{formatCurrencyBDT(selectedWoForPayments.balanceDue)}</dd></div>
          </dl>
          <Table
            label="Payments"
            rows={selectedWoForPayments.payments || []}
            empty="No payments on this work order yet"
            columns={[
              {
                head: 'Receipt',
                className: 'is-lead',
                cell: (p) => (
                  <>
                    <span className="ref strong">{p.receiptNumber || p.id}</span>
                    <span className="sub">{formatDate(p.paymentDate || p.receiptDate)}, {p.paymentMode}</span>
                  </>
                ),
              },
              {
                head: 'For',
                className: 'is-wide',
                cell: (p) => (
                  <>
                    <span>{p.paymentHead || p.paymentCategory}</span>
                    {p.transactionNote && <span className="sub clamp" title={p.transactionNote}>{p.transactionNote}</span>}
                  </>
                ),
              },
              { head: 'Amount', className: 'is-num', cell: (p) => <span className="num strong">{formatCurrencyBDT(p.amount)}</span> },
              {
                head: 'Actions',
                className: 'is-actions',
                cell: (p) => (
                  <ReceiptActions receipt={p} onEdit={false} onDelete={isAdmin ? () => handleDeleteReceiptFromModal(p.id) : undefined} />
                ),
              },
            ]}
          />
          <div className="dialog-actions">
            <button type="button" className="button button-secondary" onClick={() => setSelectedWoForPayments(null)}>Close</button>
            <Link to={newReceiptPath(selectedWoForPayments)} className="button button-primary"><Icon name="plus" />Add payment</Link>
          </div>
        </Dialog>
      )}
    </>
  )
}
