import { useState, useEffect, useMemo } from 'react'
import { employeeStore, ROLE_CATEGORIES, generateAppointmentRef } from '../../lib/employeeStore'
import { compileEmployeeDocumentHtml } from '../../lib/appointmentLetterCompiler'
import { downloadPdf } from '../../lib/downloadPdf'
import { formatDate } from '../../lib/formatDate'
import { formatCurrencyBDT, numberToWordsBDT } from '../../lib/numberToWords'
import { Icon } from '../../components/ui/Icon'
import { CopyLink, Dialog, Field, IconButton, PageHead, PdfButton, Search, Status, Table } from '../../components/admin/ui'

const LETTERS = {
  appointment_letter: { label: 'Appointment letter', file: 'Appointment-Letter' },
  internship_agreement: { label: 'Internship agreement', file: 'Internship-Agreement' },
  experience_certificate: { label: 'Employment certificate', file: 'Employment-Certificate' },
}
const letterFor = (type) => LETTERS[type] || LETTERS.appointment_letter
const letterFile = (doc) =>
  `${letterFor(doc.documentType).file}-${(doc.candidateName || 'Document').replace(/\s+/g, '_')}-${doc.documentRef}.pdf`
const payLabel = (isIntern) => (isIntern ? 'Stipend, monthly' : 'Gross, monthly')

export function EmployeesPage() {
  const [employees, setEmployees] = useState(() => employeeStore.getAllEmployees())
  const [documents, setDocuments] = useState(() => employeeStore.getAllDocuments())
  const [activeTab, setActiveTab] = useState('directory') // 'directory' | 'documents'

  // Filter & Search State
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  // Modals
  const [showEmployeeModal, setShowEmployeeModal] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState(null)
  const [employeeFormData, setEmployeeFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    roleCategory: 'developer_mid',
    designation: 'Software Developer (Mid Level)',
    department: 'Software Engineering',
    employmentType: 'Full-time',
    status: 'active',
    joiningDate: new Date().toISOString().split('T')[0],
    probationMonths: 3,
    salaryBDT: 65000,
    workplace: 'Hybrid (Dhaka Engineering Hub / Remote)',
    reportingTo: 'MD. Rezaul Karim, Project Manager & Team Lead',
    address: '',
    nidOrPassport: '',
    emergencyContact: '',
    responsibilitiesText: '',
    notes: '',
  })

  // Document Generation Modal
  const [showDocModal, setShowDocModal] = useState(false)
  const [targetEmployee, setTargetEmployee] = useState(null)
  const [docFormData, setDocFormData] = useState({
    documentType: 'appointment_letter',
    documentRef: '',
    issueDate: new Date().toISOString().split('T')[0],
    effectiveDate: '',
    salaryBDT: 0,
    probationMonths: 3,
    workplace: '',
    reportingTo: 'MD. Rezaul Karim, Project Manager & Team Lead',
    signatoryName: 'MD. Rezaul Karim',
    signatoryRole: 'Project Manager & Team Lead',
    signatoryCompany: 'IoT-Berg Software Engineering Team',
    responsibilitiesText: '',
  })

  // Action states
  const [isSaving, setIsSaving] = useState(false)
  const [generatingDocId, setGeneratingDocId] = useState(null)
  const [successToast, setSuccessToast] = useState(null)

  // Cloud Sync
  useEffect(() => {
    employeeStore.syncFromCloud().then((res) => {
      if (res?.employees) setEmployees(res.employees)
      if (res?.documents) setDocuments(res.documents)
    })
  }, [])

  const showNotification = (msg) => {
    setSuccessToast(msg)
    setTimeout(() => setSuccessToast(null), 3500)
  }

  // Derived Statistics
  const stats = useMemo(() => {
    const total = employees.length
    const developers = employees.filter((e) =>
      ['developer_mid_junior', 'developer_mid', 'developer_senior'].includes(e.roleCategory),
    ).length
    const sqa = employees.filter((e) => e.roleCategory === 'sqa').length
    const hr = employees.filter((e) => e.roleCategory === 'hr').length
    const interns = employees.filter((e) => e.roleCategory === 'intern').length
    const productAndMgmt = employees.filter((e) =>
      ['product_manager', 'management'].includes(e.roleCategory),
    ).length
    const accounts = employees.filter((e) => e.roleCategory === 'accounts').length

    return { total, developers, sqa, hr, interns, productAndMgmt, accounts }
  }, [employees])

  // Filtered Employees
  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) => {
      if (selectedCategory !== 'all' && emp.roleCategory !== selectedCategory) {
        return false
      }
      if (statusFilter !== 'all' && emp.status !== statusFilter) {
        return false
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim()
        const matchName = (emp.fullName || '').toLowerCase().includes(q)
        const matchId = (emp.employeeId || '').toLowerCase().includes(q)
        const matchDesignation = (emp.designation || '').toLowerCase().includes(q)
        const matchEmail = (emp.email || '').toLowerCase().includes(q)
        const matchPhone = (emp.phone || '').toLowerCase().includes(q)
        if (!matchName && !matchId && !matchDesignation && !matchEmail && !matchPhone) {
          return false
        }
      }
      return true
    })
  }, [employees, selectedCategory, statusFilter, searchQuery])

  // Handle Category Change in Employee Form (auto-fills default role parameters)
  const handleRoleCategoryChange = (categoryKey) => {
    const roleConfig = employeeStore.getRoleConfig(categoryKey)
    setEmployeeFormData((prev) => ({
      ...prev,
      roleCategory: categoryKey,
      designation: roleConfig.defaultDesignations[0],
      department: roleConfig.defaultDepartment,
      employmentType: roleConfig.defaultEmploymentType,
      probationMonths: roleConfig.defaultProbationMonths,
      salaryBDT: roleConfig.defaultSalaryBDT,
      responsibilitiesText: roleConfig.defaultResponsibilities.join('\n'),
    }))
  }

  const handleOpenAddModal = () => {
    const defaultRole = employeeStore.getRoleConfig('developer_mid')
    setEditingEmployee(null)
    setEmployeeFormData({
      fullName: '',
      email: '',
      phone: '',
      roleCategory: 'developer_mid',
      designation: defaultRole.defaultDesignations[0],
      department: defaultRole.defaultDepartment,
      employmentType: defaultRole.defaultEmploymentType,
      status: 'active',
      joiningDate: new Date().toISOString().split('T')[0],
      probationMonths: defaultRole.defaultProbationMonths,
      salaryBDT: defaultRole.defaultSalaryBDT,
      workplace: 'Hybrid (Dhaka Engineering Hub / Remote)',
      reportingTo: 'MD. Rezaul Karim, Project Manager & Team Lead',
      address: '',
      nidOrPassport: '',
      emergencyContact: '',
      responsibilitiesText: defaultRole.defaultResponsibilities.join('\n'),
      notes: '',
    })
    setShowEmployeeModal(true)
  }

  const handleOpenEditModal = (emp) => {
    setEditingEmployee(emp)
    const roleConfig = employeeStore.getRoleConfig(emp.roleCategory)
    const resp =
      Array.isArray(emp.responsibilities) && emp.responsibilities.length > 0
        ? emp.responsibilities
        : roleConfig.defaultResponsibilities

    setEmployeeFormData({
      fullName: emp.fullName || '',
      email: emp.email || '',
      phone: emp.phone || '',
      roleCategory: emp.roleCategory || 'developer_mid',
      designation: emp.designation || '',
      department: emp.department || 'Software Engineering',
      employmentType: emp.employmentType || 'Full-time',
      status: emp.status || 'active',
      joiningDate: emp.joiningDate || '',
      probationMonths: emp.probationMonths != null ? emp.probationMonths : 3,
      salaryBDT: emp.salaryBDT != null ? emp.salaryBDT : 0,
      workplace: emp.workplace || 'Hybrid (Dhaka Engineering Hub / Remote)',
      reportingTo: emp.reportingTo || 'MD. Rezaul Karim, Project Manager & Team Lead',
      address: emp.address || '',
      nidOrPassport: emp.nidOrPassport || '',
      emergencyContact: emp.emergencyContact || '',
      responsibilitiesText: resp.join('\n'),
      notes: emp.notes || '',
    })
    setShowEmployeeModal(true)
  }

  const handleSaveEmployee = async (e) => {
    e.preventDefault()
    if (!employeeFormData.fullName.trim()) {
      alert('Enter the full name')
      return
    }

    setIsSaving(true)
    try {
      const respArray = employeeFormData.responsibilitiesText
        .split('\n')
        .map((s) => s.trim().replace(/^[-*•\d.]+\s*/, ''))
        .filter(Boolean)

      const payload = {
        ...employeeFormData,
        id: editingEmployee ? editingEmployee.id : undefined,
        employeeId: editingEmployee ? editingEmployee.employeeId : undefined,
        responsibilities: respArray,
      }
      const saved = await employeeStore.saveEmployeeAsync(payload)
      setEmployees(employeeStore.getAllEmployees())
      setShowEmployeeModal(false)
      showNotification(
        editingEmployee
          ? `Updated record for ${saved.fullName} (${saved.employeeId})`
          : `Added new employee ${saved.fullName} (${saved.employeeId})`,
      )
    } catch (err) {
      console.error('Failed to save employee:', err)
      alert(`Employee not saved: ${err.message}`)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteEmployee = async (emp) => {
    if (confirm(`Delete the record of ${emp.fullName} (${emp.employeeId})?`)) {
      try {
        await employeeStore.deleteEmployeeAsync(emp.id)
      } catch (err) {
        alert(`Employee not removed: ${err.message}`)
        return
      }
      setEmployees(employeeStore.getAllEmployees())
      showNotification(`Employee ${emp.fullName} removed`)
    }
  }

  // Open Document Generator Modal for Employee
  const handleOpenDocModal = (emp) => {
    setTargetEmployee(emp)
    const isIntern = emp.roleCategory === 'intern'
    const newRef = generateAppointmentRef(documents.map((d) => d.documentRef))
    const respList =
      Array.isArray(emp.responsibilities) && emp.responsibilities.length > 0
        ? emp.responsibilities
        : employeeStore.getRoleConfig(emp.roleCategory).defaultResponsibilities

    setDocFormData({
      documentType: isIntern ? 'internship_agreement' : 'appointment_letter',
      documentRef: newRef,
      issueDate: new Date().toISOString().split('T')[0],
      effectiveDate: emp.joiningDate || new Date().toISOString().split('T')[0],
      salaryBDT: emp.salaryBDT || 0,
      probationMonths: emp.probationMonths || 3,
      workplace: emp.workplace || 'Hybrid (Dhaka Engineering Hub / Remote)',
      reportingTo: emp.reportingTo || 'MD. Rezaul Karim, Project Manager & Team Lead',
      signatoryName: 'MD. Rezaul Karim',
      signatoryRole: 'Project Manager & Team Lead',
      signatoryCompany: 'IoT-Berg Software Engineering Team',
      responsibilitiesText: respList.join('\n'),
    })
    setShowDocModal(true)
  }

  const handleGeneratePdf = async (e) => {
    if (e) e.preventDefault()
    if (!targetEmployee) return

    setGeneratingDocId(targetEmployee.id)
    try {
      const respArray = docFormData.responsibilitiesText
        .split('\n')
        .map((s) => s.trim().replace(/^[-*•\d.]+\s*/, ''))
        .filter(Boolean)

      const docRecord = {
        employeeId: targetEmployee.employeeId,
        candidateName: targetEmployee.fullName,
        designation: targetEmployee.designation,
        roleCategory: targetEmployee.roleCategory,
        department: targetEmployee.department,
        documentType: docFormData.documentType,
        documentRef: docFormData.documentRef,
        issueDate: docFormData.issueDate,
        effectiveDate: docFormData.effectiveDate,
        salaryBDT: docFormData.salaryBDT,
        salaryInWords: numberToWordsBDT(docFormData.salaryBDT),
        probationMonths: docFormData.probationMonths,
        workplace: docFormData.workplace,
        reportingTo: docFormData.reportingTo,
        signatoryName: docFormData.signatoryName,
        signatoryRole: docFormData.signatoryRole,
        signatoryCompany: docFormData.signatoryCompany,
        address: targetEmployee.address,
        phone: targetEmployee.phone,
        email: targetEmployee.email,
        responsibilities: respArray,
      }

      const filename = letterFile(docRecord)
      await downloadPdf(await compileEmployeeDocumentHtml(docRecord, window.location.origin), filename)

      await employeeStore.saveDocumentAsync(docRecord)
      setDocuments(employeeStore.getAllDocuments())

      showNotification(`${filename} is saved`)
      setShowDocModal(false)
    } catch (err) {
      console.error('Failed to generate appointment letter PDF:', err)
      alert(`The letter was not finished: ${err.message}`)
    } finally {
      setGeneratingDocId(null)
    }
  }

  const handleDownloadSavedDoc = async (doc) => {
    await downloadPdf(await compileEmployeeDocumentHtml(doc, window.location.origin), letterFile(doc))
  }

  const handleDeleteDocument = async (id) => {
    if (confirm('Delete this letter record? Its public page will stop working.')) {
      try {
        await employeeStore.deleteDocumentAsync(id)
      } catch (err) {
        alert(`Document not deleted: ${err.message}`)
        return
      }
      setDocuments(employeeStore.getAllDocuments())
      showNotification('Letter record deleted')
    }
  }

  const roleConfig = employeeStore.getRoleConfig(employeeFormData.roleCategory)
  const field = (key) => ({
    value: employeeFormData[key],
    onChange: (e) => setEmployeeFormData({ ...employeeFormData, [key]: e.target.value }),
  })
  const docField = (key) => ({
    value: docFormData[key],
    onChange: (e) => setDocFormData({ ...docFormData, [key]: e.target.value }),
  })
  const tally = [
    ['Everyone', stats.total],
    ['Developers', stats.developers],
    ['SQA', stats.sqa],
    ['Interns', stats.interns],
    ['HR', stats.hr],
    ['Product and management', stats.productAndMgmt],
    ['Accounts', stats.accounts],
  ]

  return (
    <>
      <PageHead
        title="Employees"
        actions={<button type="button" className="button button-primary" onClick={handleOpenAddModal}><Icon name="plus" />Add employee</button>}
      />

      {successToast && (
        <p className="toast" role="status"><Icon name="check" />{successToast}</p>
      )}

      <dl className="tally is-small">
        {tally.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd className="num">{value}</dd></div>
        ))}
      </dl>

      <div className="tabs" role="group" aria-label="Records">
        <button type="button" aria-pressed={activeTab === 'directory'} onClick={() => setActiveTab('directory')}>
          Directory <span className="count">{employees.length}</span>
        </button>
        <button type="button" aria-pressed={activeTab === 'documents'} onClick={() => setActiveTab('documents')}>
          Issued letters <span className="count">{documents.length}</span>
        </button>
      </div>

      {activeTab === 'directory' && (
        <>
          <div className="filters">
            <Search
              label="Search name, ID, title or email"
              value={searchQuery}
              onChange={setSearchQuery}
              count={`${filteredEmployees.length} of ${employees.length}`}
            />
            <select className="control" aria-label="Role" value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
              <option value="all">All roles</option>
              {ROLE_CATEGORIES.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.label} ({employees.filter((e) => e.roleCategory === role.id).length})
                </option>
              ))}
            </select>
            <select className="control" aria-label="Status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">Any status</option>
              <option value="active">Active</option>
              <option value="probation">Probation or intern</option>
              <option value="onboarding">Onboarding</option>
              <option value="former">Former</option>
            </select>
          </div>

          <Table
            label="Employees"
            rows={filteredEmployees}
            empty={employees.length ? 'Nobody matches these filters' : 'No employees yet'}
            columns={[
              {
                head: 'Name',
                className: 'is-lead',
                cell: (emp) => (
                  <>
                    <span className="strong">{emp.fullName}</span>
                    <span className="sub ref">{emp.employeeId}</span>
                    {emp.phone && <span className="sub">{emp.phone}</span>}
                  </>
                ),
              },
              {
                head: 'Role',
                cell: (emp) => (
                  <>
                    <span>{emp.designation}</span>
                    <span className="sub">{emp.department}, {(emp.employmentType || 'Full-time').toLowerCase()}</span>
                  </>
                ),
              },
              {
                head: 'Pay',
                className: 'is-num',
                cell: (emp) => (
                  <>
                    <span className="num">{formatCurrencyBDT(emp.salaryBDT)}</span>
                    <span className="sub">{payLabel(emp.roleCategory === 'intern')}</span>
                  </>
                ),
              },
              {
                head: 'Joined',
                cell: (emp) => (
                  <>
                    <span className="num">{formatDate(emp.joiningDate)}</span>
                    <span className="sub">{emp.probationMonths || 3} months probation</span>
                  </>
                ),
              },
              { head: 'Status', cell: (emp) => <Status value={emp.status || 'active'} /> },
              {
                head: 'Actions',
                className: 'is-actions',
                cell: (emp) => (
                  <div className="row-actions">
                    <button type="button" className="button button-secondary button-sm" onClick={() => handleOpenDocModal(emp)}>Write letter</button>
                    <IconButton icon="pen" label={`Edit ${emp.fullName}`} onClick={() => handleOpenEditModal(emp)} />
                    <IconButton icon="trash" label={`Delete ${emp.fullName}`} danger onClick={() => handleDeleteEmployee(emp)} />
                  </div>
                ),
              },
            ]}
          />
        </>
      )}

      {activeTab === 'documents' && (
        <Table
          label="Issued letters"
          rows={documents}
          empty="No letters yet. Write one from an employee's row in the directory."
          columns={[
            {
              head: 'Letter',
              className: 'is-lead',
              cell: (doc) => (
                <>
                  <span className="strong">{letterFor(doc.documentType).label}</span>
                  <span className="sub ref">{doc.documentRef}</span>
                </>
              ),
            },
            {
              head: 'Employee',
              cell: (doc) => (
                <>
                  <span>{doc.candidateName}</span>
                  <span className="sub">{doc.designation}</span>
                  <span className="sub ref">{doc.employeeId}</span>
                </>
              ),
            },
            {
              head: 'Issued',
              cell: (doc) => (
                <>
                  <span className="num">{formatDate(doc.issueDate)}</span>
                  <span className="sub">From {formatDate(doc.effectiveDate)}</span>
                </>
              ),
            },
            {
              head: 'Pay',
              className: 'is-num',
              cell: (doc) => (
                <>
                  <span className="num">{formatCurrencyBDT(doc.salaryBDT)}</span>
                  <span className="sub">{payLabel(doc.documentType === 'internship_agreement')}</span>
                </>
              ),
            },
            { head: 'Status', cell: (doc) => <Status value={doc.status} /> },
            {
              head: 'Actions',
              className: 'is-actions',
              cell: (doc) => (
                <div className="row-actions">
                  <PdfButton run={() => handleDownloadSavedDoc(doc)} />
                  <CopyLink path={`/verify?doc=${encodeURIComponent(doc.documentRef)}`} label="Copy the public link" />
                  <IconButton icon="trash" label="Delete letter record" danger onClick={() => handleDeleteDocument(doc.id)} />
                </div>
              ),
            },
          ]}
        />
      )}

      {showEmployeeModal && (
        <Dialog
          title={editingEmployee ? `Edit ${editingEmployee.fullName}` : 'Add employee'}
          sub={editingEmployee?.employeeId}
          onClose={() => setShowEmployeeModal(false)}
        >
          <form onSubmit={handleSaveEmployee}>
            <fieldset>
              <legend>Role</legend>
              <div className="form-row">
                <Field
                  id="emp-role-cat"
                  label="Role"
                  hint="Changing it fills in the usual title, pay and duties"
                  as="select"
                  value={employeeFormData.roleCategory}
                  onChange={(e) => handleRoleCategoryChange(e.target.value)}
                >
                  {ROLE_CATEGORIES.map((role) => <option key={role.id} value={role.id}>{role.label}</option>)}
                </Field>
                <Field id="emp-desig" label="Job title" required {...field('designation')} />
              </div>
              <div className="chips" role="group" aria-label="Usual titles for this role">
                {roleConfig.defaultDesignations.map((title) => (
                  <button
                    key={title}
                    type="button"
                    aria-pressed={employeeFormData.designation === title}
                    onClick={() => setEmployeeFormData({ ...employeeFormData, designation: title })}
                  >
                    {title}
                  </button>
                ))}
              </div>
              <div className="form-row is-3">
                <Field id="emp-dept" label="Department" {...field('department')} />
                <Field id="emp-emp-type" label="Employment" as="select" {...field('employmentType')}>
                  <option value="Full-time">Full-time</option>
                  <option value="Internship">Internship</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                </Field>
                <Field id="emp-status" label="Status" as="select" {...field('status')}>
                  <option value="active">Active</option>
                  <option value="probation">Probation or intern</option>
                  <option value="onboarding">Onboarding</option>
                  <option value="former">Former</option>
                </Field>
              </div>
            </fieldset>

            <fieldset>
              <legend>Person</legend>
              <div className="form-row">
                <Field id="emp-fullname" label="Full name" required {...field('fullName')} />
                <Field id="emp-email" label="Email" type="email" {...field('email')} />
              </div>
              <div className="form-row">
                <Field id="emp-phone" label="Phone" type="tel" placeholder="+880 1712-345678" {...field('phone')} />
                <Field id="emp-nid" label="NID or student ID (optional)" {...field('nidOrPassport')} />
              </div>
              <Field id="emp-addr" label="Home address" {...field('address')} />
            </fieldset>

            <fieldset>
              <legend>Pay and terms</legend>
              <div className="form-row is-3">
                <Field
                  id="emp-salary"
                  label={employeeFormData.roleCategory === 'intern' ? 'Monthly stipend, BDT' : 'Monthly gross, BDT'}
                  hint={numberToWordsBDT(Number(employeeFormData.salaryBDT) || 0)}
                  type="number"
                  inputMode="numeric"
                  min="0"
                  step="1000"
                  required
                  {...field('salaryBDT')}
                />
                <Field id="emp-joining" label="Joining date" type="date" required {...field('joiningDate')} />
                <Field id="emp-probation" label="Probation, months" type="number" min="1" max="12" {...field('probationMonths')} />
              </div>
              <div className="form-row">
                <Field id="emp-workplace" label="Workplace" {...field('workplace')} />
                <Field id="emp-reporting" label="Reports to" {...field('reportingTo')} />
              </div>
            </fieldset>

            <fieldset>
              <legend>Duties</legend>
              <Field id="emp-duties" label="One per line" hint="Printed as a list in the letter" as="textarea" rows="5" {...field('responsibilitiesText')} />
            </fieldset>

            <div className="dialog-actions">
              <button type="button" className="button button-secondary" onClick={() => setShowEmployeeModal(false)}>Cancel</button>
              <button type="submit" className="button button-primary" disabled={isSaving}>
                {isSaving ? 'Saving' : editingEmployee ? 'Save changes' : 'Add employee'}
              </button>
            </div>
          </form>
        </Dialog>
      )}

      {showDocModal && targetEmployee && (
        <Dialog title="Write letter" sub={`${targetEmployee.fullName}, ${targetEmployee.designation}`} onClose={() => setShowDocModal(false)}>
          <form onSubmit={handleGeneratePdf}>
            <div className="form-row">
              <Field id="doc-type" label="Letter" as="select" {...docField('documentType')}>
                {Object.entries(LETTERS).map(([type, letter]) => <option key={type} value={type}>{letter.label}</option>)}
              </Field>
              <Field id="doc-ref" label="Reference" hint="Printed on the letter and in its QR code" required {...docField('documentRef')} />
            </div>
            <div className="form-row">
              <Field id="doc-issue" label="Issue date" type="date" required {...docField('issueDate')} />
              <Field id="doc-effective" label="Joining date" type="date" required {...docField('effectiveDate')} />
            </div>
            <div className="form-row is-3">
              <Field
                id="doc-salary"
                label="Monthly pay, BDT"
                hint={numberToWordsBDT(Number(docFormData.salaryBDT) || 0)}
                type="number"
                inputMode="numeric"
                min="0"
                required
                {...docField('salaryBDT')}
              />
              <Field id="doc-prob" label="Probation, months" type="number" min="1" max="12" {...docField('probationMonths')} />
              <Field id="doc-workplace" label="Workplace" {...docField('workplace')} />
            </div>
            <Field id="doc-duties" label="Duties, one per line" as="textarea" rows="5" {...docField('responsibilitiesText')} />
            <p className="sub">Signed by {docFormData.signatoryName}, {docFormData.signatoryRole}. The PDF carries the logo, the seal and a QR code to its public page.</p>
            <div className="dialog-actions">
              <button type="button" className="button button-secondary" onClick={() => setShowDocModal(false)}>Cancel</button>
              <button type="submit" className="button button-primary" disabled={Boolean(generatingDocId)}>
                {generatingDocId ? 'Making the PDF' : 'Save and download PDF'}
              </button>
            </div>
          </form>
        </Dialog>
      )}
    </>
  )
}
