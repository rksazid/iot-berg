# IoT-Berg Admin Accounts

Who can sign in to the admin portal and what each account may do. This file holds no passwords: they are stored as hashes in the Vercel project settings. The passwords that used to be listed here no longer work.

---

## 1. Access Portals

- **Production URL**: [https://iot-berg.vercel.app/admin/login](https://iot-berg.vercel.app/admin/login)
- **Local Development URL**: `http://localhost:5173/admin/login`

---

## 2. Accounts

### Account 1: Primary Administrator (Team Lead)
*Full superuser privileges across all modules.*

| Field | Detail |
|---|---|
| **Full Name** | MD. Rezaul Karim |
| **Designation** | Project Manager & Team Lead |
| **System Role** | `admin` (Unrestricted Superuser) |
| **Primary Username** | `rksazid` |
| **Primary Email** | `rksazid@gmail.com` |
| **Accepted Alternate Emails** | `admin@iotberg.com`, `admin@iot-berg.com`, `lead@iotberg.com` |

---

### Account 2: Finance & Operations Manager
*Operational management of work orders, payment vouchers, and employee rosters.*

| Field | Detail |
|---|---|
| **Full Name** | Finance & Ops Manager |
| **Designation** | Finance & Accounts Specialist |
| **System Role** | `manager` |
| **Primary Username** | `manager` |
| **Primary Email** | `finance@iotberg.com` |
| **Accepted Alternate Emails** | `finance@iotberg.cloud`, `manager@iotberg.com` |

---

### Account 3: Compliance Auditor
*Read-only compliance and verification access for accounting and legal audits.*

| Field | Detail |
|---|---|
| **Full Name** | Compliance Auditor |
| **Designation** | External Audit & Verification Specialist |
| **System Role** | `auditor` (Read-Only) |
| **Primary Username** | `auditor` |
| **Primary Email** | `auditor@iotberg.com` |
| **Accepted Alternate Emails** | `auditor@iotberg.cloud` |

---

## 3. Role Permissions Matrix

| Module / Action | `admin` (Team Lead) | `manager` (Finance/Ops) | `auditor` (Compliance) |
|---|:---:|:---:|:---:|
| **Admin Dashboard Overview** | Full Access | Full Access | View Only |
| **Client Work Orders** | Create, Edit, Delete | Create, Edit | View Only |
| **Payment Receipts** | Issue, Approve, Void, Download PDF | Issue, Edit, Download PDF | View & Download PDF |
| **Employee Directory** | Register, Edit, Delete, Issue Letter | Register, Edit, Issue Letter | View Only |
| **Trusted Partners Slider** | Add, Reorder, Toggle, Delete | Add, Reorder | View Only |
| **Document Studio (/convert)** | Full Access | Full Access | Full Access |
| **QR Verification Portal (/verify)** | Full Access | Full Access | Full Access |

---

## 4. Setting or changing a password

Run `npm run admin:password` (add `-- manager` or `-- auditor` for the other accounts). See "Admin access" in `README.md`.
