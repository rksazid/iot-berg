import { generateNonRevealingId } from './workOrderStore.js'
import { numberToWordsBDT } from './numberToWords.js'
import { adminRequest, registryAction } from './adminApi.js'

const EMPLOYEES_STORAGE_KEY = 'iotberg_employees_v1'
const EMPLOYEE_DOCS_STORAGE_KEY = 'iotberg_employee_docs_v1'
const BACKEND_INFO_KEY = 'iotberg_storage_backend'

export const ROLE_CATEGORIES = [
  {
    id: 'intern',
    label: 'Intern',
    shortLabel: 'Intern',
    color: '#818cf8', // Indigo
    bg: 'rgba(99, 102, 241, 0.12)',
    border: 'rgba(99, 102, 241, 0.3)',
    defaultDepartment: 'Software Engineering',
    defaultEmploymentType: 'Internship',
    defaultProbationMonths: 3,
    defaultSalaryBDT: 15000,
    salaryLabel: 'Monthly Stipend',
    defaultDesignations: [
      'Software Engineering Intern',
      'SQA Intern',
      'HR Intern',
      'Frontend Developer Intern',
      'Backend & Cloud Intern',
      'Product & UI/UX Intern',
      'Accounts & Finance Intern',
      'Operations & Management Intern',
    ],
    defaultResponsibilities: [
      'Contribute to production web and cloud feature development under senior engineering mentorship.',
      'Participate in daily standups, technical sprint retrospectives, and architecture design discussions.',
      'Implement responsive UI components and backend REST/GraphQL endpoints with unit test coverage.',
      'Collaborate on bug triage, QA verification, and technical documentation.',
    ],
  },
  {
    id: 'developer_mid_junior',
    label: 'Software Developer (Mid-Junior Level)',
    shortLabel: 'Mid-Junior Dev',
    color: '#38bdf8', // Sky
    bg: 'rgba(56, 189, 248, 0.12)',
    border: 'rgba(56, 189, 248, 0.3)',
    defaultDepartment: 'Software Engineering',
    defaultEmploymentType: 'Full-time',
    defaultProbationMonths: 3,
    defaultSalaryBDT: 38000,
    salaryLabel: 'Monthly Gross Salary',
    defaultDesignations: [
      'Software Developer (Junior Level)',
      'Software Developer (Mid-Junior Level)',
      'Associate Full-Stack Developer',
      'Associate Frontend Developer',
    ],
    defaultResponsibilities: [
      'Develop, test, and maintain client-facing web applications and cloud API integrations.',
      'Collaborate with Senior Engineers to write clean, modular, and maintainable production code.',
      'Participate in peer code reviews, CI/CD pipeline deployments, and bug resolution cycles.',
      'Ensure cross-browser compatibility, responsive performance, and high code test coverage.',
    ],
  },
  {
    id: 'developer_mid',
    label: 'Software Developer (Mid Level)',
    shortLabel: 'Mid Dev',
    color: '#2dd4bf', // Teal
    bg: 'rgba(45, 212, 191, 0.12)',
    border: 'rgba(45, 212, 191, 0.3)',
    defaultDepartment: 'Software Engineering',
    defaultEmploymentType: 'Full-time',
    defaultProbationMonths: 3,
    defaultSalaryBDT: 65000,
    salaryLabel: 'Monthly Gross Salary',
    defaultDesignations: [
      'Software Developer (Mid Level)',
      'Full-Stack Software Engineer',
      'Backend & Cloud Engineer',
      'Frontend Specialist',
    ],
    defaultResponsibilities: [
      'Architect, develop, and deliver scalable full-stack web applications and microservices.',
      'Manage database schemas, query optimizations, and API contracts (PostgreSQL / Neon, REST).',
      'Lead sprint technical tasks, review pull requests, and enforce high coding standards.',
      'Mentor junior engineers and interns to accelerate team productivity and technical skill growth.',
    ],
  },
  {
    id: 'developer_senior',
    label: 'Software Developer (Senior Level)',
    shortLabel: 'Senior Dev',
    color: '#34d399', // Emerald
    bg: 'rgba(52, 211, 153, 0.12)',
    border: 'rgba(52, 211, 153, 0.3)',
    defaultDepartment: 'Software Engineering',
    defaultEmploymentType: 'Full-time',
    defaultProbationMonths: 3,
    defaultSalaryBDT: 110000,
    salaryLabel: 'Monthly Gross Salary',
    defaultDesignations: [
      'Software Developer (Senior Level)',
      'Senior Full-Stack Engineer',
      'Lead Cloud Architect',
      'Principal Software Engineer',
    ],
    defaultResponsibilities: [
      'Provide architectural leadership for enterprise IoT, web, and distributed cloud applications.',
      'Drive core system performance, fault tolerance, security audits, and cloud infrastructure scalability.',
      'Direct technical RFCs, sprint planning, engineering standards, and release governance.',
      'Collaborate with Product Management to translate business goals into technical specifications.',
    ],
  },
  {
    id: 'sqa',
    label: 'SQA Engineer',
    shortLabel: 'SQA',
    color: '#ec4899', // Pink / Rose
    bg: 'rgba(236, 72, 153, 0.12)',
    border: 'rgba(236, 72, 153, 0.3)',
    defaultDepartment: 'Quality Assurance & Testing',
    defaultEmploymentType: 'Full-time',
    defaultProbationMonths: 3,
    defaultSalaryBDT: 48000,
    salaryLabel: 'Monthly Gross Salary',
    defaultDesignations: [
      'SQA',
      'Junior SQA',
      'Senior SQA Engineer',
      'SQA Engineer',
      'Lead SQA Automation Engineer',
    ],
    defaultResponsibilities: [
      'Design, execute, and maintain manual and automated test suites across web, API, and cloud services.',
      'Perform functional, regression, latency, load, and cross-browser quality verification.',
      'Identify, reproduce, document, and track software defects in collaboration with developers.',
      'Validate document generation, security compliance, and ensure zero-defect production releases.',
    ],
  },
  {
    id: 'product_manager',
    label: 'Product Manager',
    shortLabel: 'Product Manager',
    color: '#fb923c', // Orange
    bg: 'rgba(251, 146, 60, 0.12)',
    border: 'rgba(251, 146, 60, 0.3)',
    defaultDepartment: 'Product & Delivery',
    defaultEmploymentType: 'Full-time',
    defaultProbationMonths: 3,
    defaultSalaryBDT: 75000,
    salaryLabel: 'Monthly Gross Salary',
    defaultDesignations: [
      'Product Manager',
      'Associate Product Manager',
      'Senior Product Manager',
      'Technical Product Owner',
    ],
    defaultResponsibilities: [
      'Own product roadmap, sprint backlogs, user story definitions, and functional specifications.',
      'Bridge client expectations with engineering execution to guarantee on-time project deliveries.',
      'Define OKRs, track key delivery metrics, and coordinate user acceptance testing (UAT).',
      'Facilitate agile sprint planning, backlog grooming, and customer feedback iterations.',
    ],
  },
  {
    id: 'hr',
    label: 'Human Resources (HR)',
    shortLabel: 'HR',
    color: '#f59e0b', // Amber / Gold
    bg: 'rgba(245, 158, 11, 0.12)',
    border: 'rgba(245, 158, 11, 0.3)',
    defaultDepartment: 'Human Resources & People Operations',
    defaultEmploymentType: 'Full-time',
    defaultProbationMonths: 3,
    defaultSalaryBDT: 60000,
    salaryLabel: 'Monthly Gross Salary',
    defaultDesignations: [
      'HR Manager',
      'Assistant HR Manager',
      'Human Resources Executive',
      'HR & Talent Acquisition Lead',
    ],
    defaultResponsibilities: [
      'Direct end-to-end talent recruitment pipelines, candidate interviews, and employee onboarding.',
      'Administer official appointment letters, internship contracts, NDA records, and personnel files.',
      'Maintain corporate HR policies, workplace culture initiatives, and performance evaluation cycles.',
      'Coordinate with Accounts & Finance on monthly payroll, compensation, and statutory compliance.',
    ],
  },
  {
    id: 'management',
    label: 'Management',
    shortLabel: 'Management',
    color: '#c084fc', // Purple
    bg: 'rgba(192, 132, 252, 0.12)',
    border: 'rgba(192, 132, 252, 0.3)',
    defaultDepartment: 'Executive Management',
    defaultEmploymentType: 'Full-time',
    defaultProbationMonths: 3,
    defaultSalaryBDT: 95000,
    salaryLabel: 'Monthly Gross Salary',
    defaultDesignations: [
      'Project Manager & Team Lead',
      'Engineering Manager',
      'HR Manager',
      'Technical Operations Director',
      'Operations & Delivery Lead',
    ],
    defaultResponsibilities: [
      'Lead organizational operations, strategic client partnerships, and high-impact deliverables.',
      'Direct cross-functional squads, hiring pipelines, performance reviews, and operational budgets.',
      'Oversee corporate contracts, work order executions, and enterprise SLA compliance.',
      'Foster a culture of technical excellence, continuous improvement, and customer satisfaction.',
    ],
  },
  {
    id: 'accounts',
    label: 'Accounts',
    shortLabel: 'Accounts',
    color: '#2dd4bf', // Teal
    bg: 'rgba(45, 212, 191, 0.12)',
    border: 'rgba(45, 212, 191, 0.3)',
    defaultDepartment: 'Finance & Accounts',
    defaultEmploymentType: 'Full-time',
    defaultProbationMonths: 3,
    defaultSalaryBDT: 45000,
    salaryLabel: 'Monthly Gross Salary',
    defaultDesignations: [
      'Accounts & Finance Executive',
      'Finance & Payroll Specialist',
      'Senior Accountant',
      'Finance Manager',
    ],
    defaultResponsibilities: [
      'Manage company bookkeeping, bank reconciliations, accounts payable, and accounts receivable.',
      'Oversee monthly employee payroll calculations, stipend disbursements, and tax reporting.',
      'Track client payment receipts, milestone settlements, and project financial balances.',
      'Prepare periodic balance sheets, profit & loss summaries, and audit trail documentation.',
    ],
  },
]

export function generateEmployeeId(existingIds = []) {
  return generateNonRevealingId('IB-EMP', existingIds)
}

export function generateAppointmentRef(existingIds = []) {
  return generateNonRevealingId('IB-APP', existingIds)
}

export function generateDocRef(type = 'DOC', existingIds = []) {
  const prefix = type === 'internship' ? 'IB-INT' : type === 'appointment' ? 'IB-APP' : 'IB-DOC'
  return generateNonRevealingId(prefix, existingIds)
}

function readLocal(key, fallback) {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : fallback
  } catch {
    return fallback
  }
}

function writeLocal(key, value) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (err) {
    console.warn(`Failed to write local key ${key}:`, err.message)
  }
}

class EmployeeStore {
  constructor() {
    this.employees = []
    this.documents = []
    this.storageBackend = 'local-storage'
    this.initialized = false
    this.cloudSyncPromise = null
    this.loadFromLocal()
  }

  loadFromLocal() {
    this.employees = readLocal(EMPLOYEES_STORAGE_KEY, [])
    this.documents = readLocal(EMPLOYEE_DOCS_STORAGE_KEY, [])
    if (typeof window !== 'undefined') {
      this.storageBackend = localStorage.getItem(BACKEND_INFO_KEY) || 'local-storage'
    }
  }

  saveToLocal() {
    writeLocal(EMPLOYEES_STORAGE_KEY, this.employees)
    writeLocal(EMPLOYEE_DOCS_STORAGE_KEY, this.documents)
  }

  /** Removes employee records from this browser on sign out. */
  clearLocal() {
    this.employees = []
    this.documents = []
    localStorage.removeItem(EMPLOYEES_STORAGE_KEY)
    localStorage.removeItem(EMPLOYEE_DOCS_STORAGE_KEY)
  }

  getStorageBackend() {
    return this.storageBackend
  }

  getRoleCategories() {
    return ROLE_CATEGORIES
  }

  getRoleConfig(roleId) {
    return (
      ROLE_CATEGORIES.find((r) => r.id === roleId) ||
      ROLE_CATEGORIES.find((r) => r.id === 'developer_mid')
    )
  }

  getAllEmployees() {
    return [...this.employees]
  }

  getEmployeeById(id) {
    if (!id) return null
    const target = String(id).toLowerCase().trim()
    return (
      this.employees.find(
        (e) =>
          String(e.id).toLowerCase() === target ||
          String(e.employeeId).toLowerCase() === target,
      ) || null
    )
  }

  async saveEmployeeAsync(employeeData) {
    const isNew = !employeeData.id
    const id = employeeData.id || generateEmployeeId(this.employees.map((e) => e.employeeId))
    const employeeId = employeeData.employeeId || id
    const roleConfig = this.getRoleConfig(employeeData.roleCategory)

    const now = new Date().toISOString()
    const record = {
      id,
      employeeId,
      fullName: employeeData.fullName?.trim() || 'Team Member',
      email: employeeData.email?.trim() || '',
      phone: employeeData.phone?.trim() || '',
      designation: employeeData.designation?.trim() || roleConfig.defaultDesignations[0],
      roleCategory: employeeData.roleCategory || 'developer_mid',
      department: employeeData.department?.trim() || roleConfig.defaultDepartment,
      employmentType: employeeData.employmentType || roleConfig.defaultEmploymentType,
      status: employeeData.status || 'active',
      joiningDate: employeeData.joiningDate || new Date().toISOString().split('T')[0],
      probationMonths: Number(employeeData.probationMonths) || roleConfig.defaultProbationMonths,
      salaryBDT: Number(employeeData.salaryBDT) || roleConfig.defaultSalaryBDT,
      salaryInWords:
        employeeData.salaryInWords ||
        numberToWordsBDT(Number(employeeData.salaryBDT) || roleConfig.defaultSalaryBDT),
      workplace: employeeData.workplace || 'Hybrid (Dhaka Engineering Hub / Remote)',
      reportingTo:
        employeeData.reportingTo || 'MD. Rezaul Karim, Project Manager & Team Lead',
      address: employeeData.address || '',
      nidOrPassport: employeeData.nidOrPassport || '',
      emergencyContact: employeeData.emergencyContact || '',
      responsibilities: Array.isArray(employeeData.responsibilities)
        ? employeeData.responsibilities
        : roleConfig.defaultResponsibilities,
      notes: employeeData.notes || '',
      createdAt: employeeData.createdAt || now,
      updatedAt: now,
    }

    await registryAction({ action: 'saveEmployee', employee: record })

    const index = this.employees.findIndex((e) => e.id === id || e.employeeId === employeeId)
    if (index >= 0) {
      this.employees[index] = { ...this.employees[index], ...record }
    } else {
      this.employees.unshift(record)
    }

    this.saveToLocal()

    return record
  }

  async deleteEmployeeAsync(id) {
    await registryAction({ action: 'deleteEmployee', id })
    const target = String(id).toLowerCase().trim()
    this.employees = this.employees.filter(
      (e) =>
        String(e.id).toLowerCase() !== target &&
        String(e.employeeId).toLowerCase() !== target,
    )
    this.saveToLocal()

    return true
  }

  getAllDocuments() {
    return [...this.documents]
  }

  getDocumentsByEmployeeId(empId) {
    if (!empId) return []
    const target = String(empId).toLowerCase().trim()
    return this.documents.filter(
      (d) =>
        String(d.employeeId).toLowerCase() === target ||
        String(d.id).toLowerCase() === target,
    )
  }

  async saveDocumentAsync(docData) {
    const now = new Date().toISOString()
    const id = docData.id || generateDocRef(docData.documentType, this.documents.map((d) => d.documentRef))
    const documentRef = docData.documentRef || id

    const record = {
      id,
      documentRef,
      employeeId: docData.employeeId,
      candidateName: docData.candidateName,
      designation: docData.designation,
      roleCategory: docData.roleCategory || 'developer_mid',
      department: docData.department || 'Software Engineering',
      documentType: docData.documentType || 'appointment_letter',
      title: docData.title || 'Official Letter of Appointment',
      issueDate: docData.issueDate || new Date().toISOString().split('T')[0],
      effectiveDate: docData.effectiveDate || docData.joiningDate || new Date().toISOString().split('T')[0],
      probationMonths: Number(docData.probationMonths) || 3,
      salaryBDT: Number(docData.salaryBDT) || 0,
      salaryInWords: docData.salaryInWords || numberToWordsBDT(Number(docData.salaryBDT) || 0),
      workplace: docData.workplace || 'Hybrid (Dhaka Engineering Hub / Remote)',
      reportingTo: docData.reportingTo || 'MD. Rezaul Karim, Project Manager & Team Lead',
      signatoryName: docData.signatoryName || 'MD. Rezaul Karim',
      signatoryRole: docData.signatoryRole || 'Project Manager & Team Lead',
      signatoryCompany: docData.signatoryCompany || 'IoT-Berg Software Engineering Team',
      status: docData.status || 'issued',
      responsibilities: Array.isArray(docData.responsibilities) ? docData.responsibilities : [],
      customClauses: docData.customClauses || '',
      verificationHash: docData.verificationHash || `${documentRef}-${Date.now()}`,
      createdAt: docData.createdAt || now,
      updatedAt: now,
    }

    await registryAction({ action: 'saveEmployeeDocument', document: record })

    const index = this.documents.findIndex((d) => d.id === id || d.documentRef === documentRef)
    if (index >= 0) {
      this.documents[index] = { ...this.documents[index], ...record }
    } else {
      this.documents.unshift(record)
    }

    this.saveToLocal()

    return record
  }

  async deleteDocumentAsync(id) {
    await registryAction({ action: 'deleteEmployeeDocument', id })
    const target = String(id).toLowerCase().trim()
    this.documents = this.documents.filter(
      (d) =>
        String(d.id).toLowerCase() !== target &&
        String(d.documentRef).toLowerCase() !== target,
    )
    this.saveToLocal()

    return true
  }

  syncFromCloud() {
    this.cloudSyncPromise ??= adminRequest('/api/registry')
      .then((data) => {
        this.storageBackend = data.storageBackend
        localStorage.setItem(BACKEND_INFO_KEY, data.storageBackend)
        this.employees = data.employees
        this.documents = data.employeeDocuments
        this.saveToLocal()
      })
      .catch((err) => console.warn('Employee sync failed:', err.message))
      .then(() => {
        this.cloudSyncPromise = null
        return { storageBackend: this.storageBackend, employees: this.employees, documents: this.documents }
      })
    return this.cloudSyncPromise
  }
}

export const employeeStore = new EmployeeStore()
