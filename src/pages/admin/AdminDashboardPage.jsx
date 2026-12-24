import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { workOrderStore } from '../../lib/workOrderStore'
import { employeeStore } from '../../lib/employeeStore'
import { formatCurrencyBDT } from '../../lib/numberToWords'
import { formatDate } from '../../lib/formatDate'
import { useAuth } from '../../context/AuthContext'
import { Icon } from '../../components/ui/Icon'
import { ContractBerg } from '../../components/admin/ContractBerg'
import { PageHead, Paid, ReceiptActions, Status, Table } from '../../components/admin/ui'

const readRecords = () => ({
  stats: workOrderStore.getSummaryStats(),
  workOrders: workOrderStore.getWorkOrders(),
  receipts: workOrderStore.getReceipts(),
  employees: employeeStore.getAllEmployees(),
})

export function AdminDashboardPage() {
  const { hasRole } = useAuth()
  const [{ stats, workOrders, receipts, employees }, setRecords] = useState(readRecords)
  const canEdit = hasRole(['admin', 'manager'])

  useEffect(() => {
    const refresh = () => setRecords(readRecords())
    workOrderStore.syncFromCloud().then(refresh)
    employeeStore.syncFromCloud().then(refresh)
  }, [])

  const total = stats.totalContractValue
  const parts = [
    ['Development', stats.totalCoreValue],
    ['Server hosting, yearly', stats.totalServerValue],
    ['Maintenance, yearly', stats.totalMaintenanceValue],
    ['Other charges', total - stats.totalCoreValue - stats.totalServerValue - stats.totalMaintenanceValue],
  ].filter(([label, value]) => value > 0 || label !== 'Other charges')
  const unsigned = receipts.filter((receipt) => receipt.status === 'pending_approval').length

  const facts = [
    { to: '/admin/work-orders', label: 'Work orders', value: stats.workOrdersCount, note: `${stats.activeProjectsCount} active` },
    { to: '/admin/receipts', label: 'Receipts', value: stats.receiptsCount, note: unsigned ? `${unsigned} to sign` : 'None waiting' },
    { to: '/admin/employees', label: 'Employees', value: employees.length, note: `${employees.filter((e) => e.status === 'probation').length} on probation` },
    { to: '/admin/partners', label: 'Partners', value: stats.partnersCount, note: 'On the home page' },
  ]

  return (
    <>
      <PageHead
        title="Dashboard"
        actions={
          canEdit && (
            <>
              <Link to="/admin/work-orders?action=new" className="button button-secondary">New work order</Link>
              <Link to="/admin/receipts/new" className="button button-primary"><Icon name="plus" />New receipt</Link>
            </>
          )
        }
      />

      <section className="money" aria-label="Contract value">
        <ContractBerg total={total} received={stats.totalPaymentsReceived} due={stats.pendingBalance} />
        <div className="money-parts">
          <h2>Contract value</h2>
          <p className="money-total num">{formatCurrencyBDT(total)}</p>
          <dl>
            {parts.map(([label, value]) => {
              const share = total > 0 ? Math.round((value / total) * 100) : 0
              return (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd className="num">{formatCurrencyBDT(value)}</dd>
                  <dd className="bar" title={`${share}% of contract value`}><span style={{ width: `${share}%` }} /></dd>
                </div>
              )
            })}
          </dl>
        </div>
      </section>

      <section className="tally" aria-label="Records">
        {facts.map((fact) => (
          <Link key={fact.to} to={fact.to}>
            <span>{fact.label}</span>
            <strong className="num">{fact.value}</strong>
            <span className="sub">{fact.note}</span>
          </Link>
        ))}
      </section>

      <div className="pair">
        <section>
          <div className="section-line">
            <h2>Recent work orders</h2>
            <Link className="text-link" to="/admin/work-orders">All {workOrders.length}</Link>
          </div>
          <Table
            compact
            label="Recent work orders"
            rows={workOrders.slice(0, 5)}
            empty="No work orders yet"
            columns={[
              {
                head: 'Client',
                className: 'is-lead',
                cell: (wo) => (
                  <>
                    <span className="strong">{wo.clientName}</span>
                    <span className="sub"><span className="ref">{wo.id}</span> {formatDate(wo.orderDate)}</span>
                  </>
                ),
              },
              { head: 'Contract', className: 'is-num', cell: (wo) => <span className="num">{formatCurrencyBDT(wo.contractValue)}</span> },
              { head: 'Received', cell: (wo) => <Paid received={wo.totalReceived} due={wo.balanceDue} total={wo.contractValue} /> },
            ]}
          />
        </section>

        <section>
          <div className="section-line">
            <h2>Recent receipts</h2>
            <Link className="text-link" to="/admin/receipts">All {receipts.length}</Link>
          </div>
          <Table
            compact
            label="Recent receipts"
            rows={receipts.slice(0, 5)}
            empty="No receipts yet"
            columns={[
              {
                head: 'Client',
                className: 'is-lead',
                cell: (rec) => (
                  <>
                    <span className="strong">{rec.clientName}</span>
                    <span className="sub"><span className="ref">{rec.receiptNumber || rec.id}</span> {formatDate(rec.receiptDate || rec.paymentDate)}</span>
                    <Status value={rec.status} />
                  </>
                ),
              },
              { head: 'Amount', className: 'is-num', cell: (rec) => <span className="num">{formatCurrencyBDT(rec.amount)}</span> },
              { head: 'Actions', className: 'is-actions', cell: (rec) => <ReceiptActions receipt={rec} /> },
            ]}
          />
        </section>
      </div>
    </>
  )
}
