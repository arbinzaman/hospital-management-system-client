# UNIECH HMS — Hospital Management System

A full-featured, responsive **Hospital & Diagnostic Management System** built with React, Vite, Tailwind CSS, and Node.js/Express + MongoDB — revived with a self-contained **Interactive Portfolio Demo Mode** so anyone can explore all clinical, diagnostic, ward, and financial workflows instantly with zero setup.

> **Live Demo:** [https://hms-uniech.vercel.app](https://hms-uniech.vercel.app)

---

## Table of Contents

- [Interactive Demo Mode](#interactive-demo-mode)
- [Demo Accounts & Roles](#demo-accounts--roles)
- [Complete Feature Set](#complete-feature-set)
- [Screenshots](#screenshots)
- [Tech Stack](#tech-stack)
- [Architecture (Demo vs Live API Mode)](#architecture-demo-vs-live-api-mode)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Project Structure](#project-structure)
- [License](#license)

---

## Interactive Demo Mode

This `demo` branch powers the live portfolio deployment with a complete in-browser mock REST engine persisted to `localStorage`:

- **One-Click Role Login**: Jump straight into any of the 6 clinical/administrative roles from the login screen without memorizing passwords.
- **Live Top-Bar Role Switcher**: Switch dynamically between `Super Admin`, `Doctor`, `Receptionist`, `Laboratorist`, `Accountant`, and `Admin` right from the navigation header to experience Role-Based Access Control (RBAC) live.
- **Full Persistent CRUD**: Register patients, book appointments, prescribe medicines, admit/discharge beds, generate invoices (which automatically spawn lab orders & PC commissions), publish lab results, record expenses, and export CSV reports — everything saves locally in your browser.
- **One-Click Reset**: Click **Reset** in the top navigation bar at any time to restore the pre-seeded realistic hospital dataset.

---

## Demo Accounts & Roles

You can use the **One-Click Demo Role Access** cards on `/user/login` or sign in manually with any of the accounts below:

| Role | Name | Email | Password | Primary Scope |
| :--- | :--- | :--- | :--- | :--- |
| **Super Admin** | Arbin Zaman | `admin@uniechhms.demo` *(or `redoxop45@gmail.com`)* | `A@@a1234` | Full system access across all modules |
| **Admin** | Sarah Rahman | `sarah.admin@uniechhms.demo` | `Demo@1234` | Staff, doctors, wards, catalog, finance & operations |
| **Doctor** | Dr. Tanvir Ahmed | `dr.tanvir@uniechhms.demo` | `Demo@1234` | Assigned appointments, digital prescriptions & Rx printing |
| **Receptionist** | Nadia Islam | `nadia.desk@uniechhms.demo` | `Demo@1234` | Patient registration, appointments, admissions & billing |
| **Laboratorist** | Kamrul Hasan | `kamrul.lab@uniechhms.demo` | `Demo@1234` | Lab test queue, structured results, rich-text & PDF reports |
| **Accountant** | Mehedi Chowdhury | `mehedi.fin@uniechhms.demo` | `Demo@1234` | Invoices, due collection, expenses & income statements |

---

## Complete Feature Set

### 1. Clinical Operations Dashboard
- Real-time KPI cards tracking **Total Patients**, **Medical Doctors**, **Hospital Beds**, **New Patients (Last 7 Days)**, **Available Doctors**, and **Available Beds**.
- **Financial & Lab Pulse Strip** for admins/accountants displaying Collected Revenue, Pending Dues, Operating Expenses, and Pending Lab Reports.
- Interactive **Hospital Schedule Calendar** (`react-calendar`) alongside a quick-access **Recent Patients** table and role-aware quick-action shortcuts.

### 2. Patient Management & Public QR Patient Portal
- Register patients with auto-generated date-stamped serial IDs (`YYMMDDP0000X`), blood group, demographics, and emergency contact details.
- Search & filter patients by Patient ID, Full Name, Phone, Blood Group, Gender, or Age with full pagination.
- Comprehensive **Patient Profile** showcasing inpatient bed assignment, emergency contact, and tabbed clinical history (**Lab Reports**, **Invoices**, and **Prescriptions**).
- **QR Code Medical Identity Card**: Auto-generates a scannable QR code linked to the public, no-login mobile patient portal (`/qr/newpatientprofile/:id`) plus a **Print QR Card** layout (`react-to-print`).

### 3. Role-Based Access Control (6 Clinical Roles) & Staff Directory
- Distinct navigation menus and operational permissions for **Super Admin**, **Admin**, **Doctor**, **Receptionist**, **Laboratorist**, and **Accountant**.
- Dedicated **Doctors Directory** with specialties and duty status, **Staff & Users Management**, strong-password validation on registration, **Profile Picture Upload**, and **Password Update**.

### 4. Appointments & Digital Prescriptions
- Book patient appointments with assigned physicians, chief complaints, consultation fees, and payment tracking.
- Dedicated **My Appointments** queue for doctors alongside an all-hospital **Appointments** view.
- Interactive **Digital Prescription (Rx) Builder** supporting multiple diagnoses, recommended lab investigations, medication schedules (`1-0-1`, `1-1-1`, etc.), follow-up dates, and a **live printable Rx preview sheet**.

### 5. Diagnostic Laboratory Suite & Multi-Level Test Catalog
- **3-Tier Test Catalog**: Organize diagnostic departments (**Main Categories**), billable tests with charges, PC commission rates, specimen nature, and room numbers (**Sub-Categories**), and clinical analytes with reference ranges (**Test Parameters**).
- **Three Report Formats Supported**:
  - **Structured Parameter Panels (`main`)**: Tabular clinical results (e.g., CBC, Lipid Profile, LFT, RFT) compared against reference normal ranges.
  - **Descriptive Radiology / Imaging (`description`)**: Rich-text clinical findings authored with **React Quill** plus optional diagnostic scan image attachment.
  - **PDF File Reports (`file`)**: Upload, preview inline, and download PDF reports (e.g., Brain MRI).
- Automatic lab order creation whenever a patient invoice includes diagnostic tests, plus **Print Report** and **Download PDF** (`jspdf` + `html2canvas` + `file-saver`).

### 6. Smart Billing, Invoicing & QR Receipt Verification
- Dynamic **Invoice Builder** supporting multi-department test selection, inpatient bed-day calculations, medicine charges, service charges, custom line items, VAT percentage, discounts, partial payments, and automatic PC commission calculation — all updated live as you type.
- **Partial & Due Payment Recording** via confirmation modals (`sweetalert2`) with automatic Paid/Due status updates.
- **Printable Invoice Receipts with Embedded Verification QR Code** (`/qr/payment/invoice/:invoiceId`) and **Monthly Invoice Report Export**.

### 7. Bed & Ward Management
- Manage **Bed Categories** (ICU, CCU, Deluxe Private Cabin, General Ward) with daily tariff rates.
- Real-time bed inventory tracking Available vs. Occupied beds, linked patient profiles, one-click **Admit Patient**, and clean **Discharge / Bed Release** workflows.

### 8. Hospital Expenses & Financial Statements
- Categorized operational expense tracking (Medical Supplies, Lab Reagents, Utilities, Equipment Maintenance, Pharmacy Stock) with full CRUD and search.
- One-click export of **Monthly Expense Reports** and **Income Statements** (Revenue vs. Operating Expenses & Net Income).

### 9. Referral Partner (PC) Commission Management
- Register referring physicians, clinics, and diagnostic referral partners (`PC`) with location and organization metadata.
- Automatically tracks referred invoices, total earned commission, paid payouts, and unpaid balances, with one-click **Mark Paid / Unpaid** payout toggles and dedicated **PC Commission Invoices**.

### 10. Mobile-First Responsive UI
- Engineered cleanly from **360px phones** to **wide desktop displays** with zero horizontal page overflow.
- Smooth mobile **slide-over navigation drawer**, responsive tables, stacked cards, touch-friendly filters, and crisp print layouts (`@media print`).

---

## Screenshots

### Login & One-Click Demo Role Access
![Login Screen](./src/components/Assets/login.png)

### Clinical Operations Dashboard (Desktop)
![Dashboard Desktop](./src/components/Assets/dashboard.png)

### Patient Profile & QR Code Medical Portal
![Patient QR Portal](./src/components/Assets/qr.png)

### Printable Invoice Receipt with QR Verification
![Invoice Receipt](./src/components/Assets/invoice.png)

### Mobile Phone Responsive Dashboard
<img src="./src/components/Assets/mobile-dashboard.png" alt="Mobile Dashboard" width="320" />

---

## Tech Stack

### Frontend (`hospital-management-system-client`)
- **Framework**: React 18, Vite 4, React Router DOM v6
- **Styling**: Tailwind CSS 3, DaisyUI, Plus Jakarta Sans typography, React Icons
- **Clinical & Document Tools**: React QR Code, React Quill, React Calendar, React-to-Print, jsPDF, html2canvas, File Saver
- **Feedback & Modals**: React Toastify, SweetAlert2

### Backend (`hospital-management-system-server` — Live API Mode)
- **Runtime & Framework**: Node.js, Express.js
- **Database**: MongoDB with Mongoose ODM (`mongoose-sequence` auto-incrementing serials)
- **Auth & Security**: JWT (`jsonwebtoken`), `bcryptjs`, `validator`, CORS
- **Exports & Uploads**: `exceljs`, `multer`, `moment`

---

## Architecture (Demo vs Live API Mode)

All data access flows through a centralized client in `src/services/api.js`:

- **Demo Mode (`VITE_DEMO_MODE=true`, default on `demo` branch)**: Routes `/api/v1/*` requests to `src/services/demoApi.js` backed by `localStorage` and seeded via `src/services/demoSeed.js` with dates relative to today.
- **Live Backend Mode (`VITE_DEMO_MODE=false`)**: Connects directly to the Express + MongoDB REST API configured via `VITE_API_BASE_URL`.

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Installation & Development

```bash
# Clone the demo branch
git clone -b demo https://github.com/arbinzaman/hospital-management-system-client.git
cd hospital-management-system-client

# Install dependencies
npm install

# Start the local development server
npm run dev
```

### Building & Previewing for Production

```bash
# Create an optimized production build
npm run build

# Preview the production build locally
npm run preview
```

---

## Environment Variables

Demo mode works out of the box without any `.env` file. To connect to a live Express + MongoDB backend instead, create a `.env` file in the client root:

```env
# Set to "false" to connect to a live backend API instead of the in-browser demo engine
VITE_DEMO_MODE=false

# Base URL of the hospital-management-system-server API
VITE_API_BASE_URL=https://your-hms-server.example.com/api/v1
```

---

## Project Structure

```text
src/
├── context/
│   └── AuthContext.jsx          # Global auth, RBAC role switcher & demo reset state
├── services/
│   ├── api.js                   # Unified fetch/download client (Demo or Live API)
│   ├── demoApi.js               # Full stateful in-browser REST API router
│   └── demoSeed.js              # Realistic date-relative hospital seed dataset
├── utils/
│   └── formatDate.js            # Safe date & BDT currency formatting helpers
└── components/
    ├── Hooks/useUserData.jsx    # AuthContext-backed user/role hook
    ├── Layouts/                 # Routes, responsive sidebar drawer & 404 page
    ├── PrivateRoutes/           # Protected route guard
    ├── Shared/                  # Navbar, PageHeader, SearchFilterBar, Pagination, Avatar, StatusBadge, EmptyState, Spinner
    └── Pages/
        ├── Login/               # Split-screen login + 1-click demo role access
        ├── Register/            # Staff registration with password strength checks
        └── Dashboard/
            ├── DashBoradHome/   # KPI overview, financial pulse, calendar & recent patients
            ├── Patients/        # Patient list, search & registration
            ├── PatientProfile/  # Clinical profile, QR portal, printable ID card, reports & invoices
            ├── Appointment/     # All appointments & appointment booking
            ├── Presciption/     # Digital prescription editor & live Rx print preview
            ├── Doctors/         # Doctor directory & doctor's My Appointments view
            ├── Test/            # Lab test queue, structured/rich-text/PDF updates & report export
            ├── Categories/      # 3-tier diagnostic test catalog (Main -> Sub -> Parameters)
            ├── Invoice/         # Live billing calculator, invoice list & QR receipt
            ├── Bed/             # Wards, bed categories, admit & discharge flows
            ├── Expense/         # Expense tracking, categories & statement exports
            ├── PC/              # Referral partners, commission ledger & PC invoices
            └── Users/           # Staff directory, profile avatar & password management
```

---

## License

This project is open source and available for portfolio and educational showcase purposes.
