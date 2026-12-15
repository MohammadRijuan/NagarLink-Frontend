# NagarLink Web Frontend

This repository contains the NagarLink service marketplace frontend, built with Next.js App Router, React, and TypeScript. The separate backend remains the source of truth for identity, permissions, payment verification, and workflow state.

The platform allows citizens to create work requests, compare quotations, select service providers, make advance payments, track assignments, review completed work, and submit feedback. Managers coordinate staff and service operations, while administrators oversee the platform.

## Core Features

- **Role-based authentication and authorization:** Admin, Manager, Staff, and Citizen.
- **Work requests:** Citizens can create and manage service requests.
- **Department and category management:** Organize services and match them with eligible staff.
- **Staff applications:** Support staff registration and application management.
- **Staff invitations:** Managers invite eligible staff members to work requests.
- **Quotation management:** Staff submit quotations, and Citizens compare and select approved quotations.
- **Advance payments:** SSLCommerz integration for 15% advance payments.
- **Assignment management:** Assignments are created only after successful payment verification.
- **Work attachments:** Upload and manage work-related files through Cloudinary.
- **Completion review:** Staff submit completed work for Manager/Admin review.
- **Feedback system:** Citizens can rate completed assignments and provide comments.

## Frontend Technology Stack

| Category | Technologies |
|---|---|
| Framework | Next.js 16 App Router |
| UI | React 19, TypeScript, Tailwind CSS 4, Base UI |
| API requests | ofetch |
| Server state | TanStack Query |
| Forms and validation | TanStack Form, Zod |
| Feedback and icons | Sonner, Lucide React |
| OAuth | Google ID-token flow through the backend |
| Payments | SSLCommerz session creation through the backend |

## User Roles

| Role | Responsibilities |
|---|---|
| `CITIZEN` | Create work requests, select quotations, pay advances, track assignments, and submit feedback. |
| `STAFF` | Respond to invitations, submit quotations, perform assigned work, upload attachments, and submit work for completion review. |
| `MANAGER` | Coordinate departments, categories, and staff; manage invitations and quotations; review submitted work. |
| `ADMIN` | Manage the platform and exercise privileged administrative oversight. |

## How NagarLink Works (Business Logic)

NagarLink is a **service marketplace for local skilled work** (electrical, plumbing, repairs and similar). A citizen describes a job, the platform finds eligible service providers ("staff"), providers compete with price quotations, the citizen picks one and pays a **15% advance online**, and only then does the job start. Everything is tracked from request to review so that both sides are protected.

### The four roles at a glance

| Role | In one sentence | Can never |
|---|---|---|
| **Citizen** | Posts jobs, chooses a provider, pays the advance, reviews the work. | See unapproved quotations, or see the provider's phone before paying. |
| **Staff (service provider)** | Accepts invitations, quotes a price, does the job, uploads proof. | See citizen contact details before the advance is paid, or quote without an accepted invitation. |
| **Manager** | Runs daily operations: invites staff, approves quotations, reviews finished work, rejects bad requests. | Force a request into a paid/assigned/completed state. |
| **Admin** | Everything a manager does, plus users, departments, categories, staff applications and payment review. | Delete or deactivate their own account. |

### The life of one job (happy path)

1. **Request** – A citizen creates a work request: title, description, department, division/city/address, phone. Status: `PENDING`.
2. **Matching** – Admins keep *departments → categories* and attach categories to staff (`staff-category`). A manager invites only active staff whose categories belong to the request's department. The request moves to `REQUESTED` and each invitation starts as `REQUESTED`.
3. **Invitation response** – Staff **accept** or **reject**. Only accepted staff may quote.
4. **Quotation** – An accepted staff member submits one fee (`PENDING`).
5. **Review** – A manager/admin marks each quotation `APPROVED` or `REJECTED`. This is allowed only while the request is still open (`REQUESTED`, nothing selected yet).
6. **Selection** – The citizen sees **only approved quotations**, each with the provider's name and fee (never the phone), and selects one. The request becomes `CITIZEN_ACCEPTED`; every other quotation is `REJECTED`. Selection is final.
7. **Advance payment** – The citizen pays **15% of the selected fee** (minimum BDT 10) through SSLCommerz. After SSLCommerz confirms, the backend validates the transaction server-side and the request becomes `ADVANCE_PAID`.
8. **Assignment** – A successful, verified payment automatically creates the assignment (`ONGOING`). From now on the citizen and the provider can see each other's contact details.
9. **Work + proof** – The provider uploads attachments (photos/files) as evidence.
10. **Completion** – The provider submits completion (requires at least one attachment). The assignment becomes `COMPLETION_SUBMITTED`.
11. **Review** – A manager/admin approves it (`COMPLETED`, request becomes `COMPLETED`) or sends it back to `ONGOING` with notes.
12. **Feedback** – The citizen rates 1–5 and may comment. One review per assignment, only after `COMPLETED`.

The platform collects and tracks only the 15% advance online. How the remaining balance is settled follows the project's payment policy; there is no online final-payment step in the current version.

### Request status reference

| Status | Meaning | Who/what moves it |
|---|---|---|
| `PENDING` | Submitted, waiting for a manager | Citizen creates |
| `REQUESTED` | Open for quotations | Manager invites staff (or sets it) |
| `REJECTED` | Closed by management, reason shown to the citizen | Manager/Admin (from `PENDING`, or from `REQUESTED` before a quotation is selected) |
| `CITIZEN_ACCEPTED` | A quotation is selected, advance not paid yet | Citizen selects a quotation |
| `CITIZEN_DECLINED` | Citizen walked away before paying | Citizen (decline) |
| `ADVANCE_PAID` | Advance verified, assignment created | **Only** payment verification |
| `COMPLETED` | Work approved | **Only** assignment review |

> Managers cannot type a request into `ADVANCE_PAID`, `ASSIGNED`, `COMPLETED` or `CITIZEN_ACCEPTED`. Those states exist only as the result of real events (payment, selection, review), so money can never be bypassed.

### Payment rules in detail

- **Amount:** exactly 15% of the selected quotation, rounded to 2 decimals; minimum BDT 10. The frontend only displays it – the backend calculates it.
- **One active payment per request:** a database-level unique index guarantees there is never more than one `PENDING` or `PAID` payment for a request, even under double-clicks or parallel requests (a second attempt returns `409`).
- **Session lifetime:** an unfinished payment session blocks a new one for 30 minutes. A cancelled or failed payment can be retried immediately.
- **Gateway callbacks:** SSLCommerz sends the citizen's browser back to the API (`/payments/success|failure|cancel`) and also calls the server-to-server IPN. These endpoints are allowed from the gateway's origin on purpose, then redirect to `/payment/success`, `/payment/failed`, `/payment/cancelled` or `/payment/under-review` on this frontend.
- **Never trust the browser:** on success the backend calls SSLCommerz's validation API with the `val_id` and checks transaction id, store id, currency and **amount**. A forged or tampered callback does not mark anything as paid.
- **Safe to repeat:** the success redirect and the IPN can both arrive (in any order, repeatedly). Only the first one changes state; exactly one assignment is ever created.
- **Risk review (live mode):** a transaction SSLCommerz flags as risky is held for manual review. A manager/admin approves it (`PATCH /payments/:id/approve`) before the assignment is created.
- **Decline:** a citizen can decline a request in `REQUESTED` or `CITIZEN_ACCEPTED` as long as nothing was paid and no payment session is still open. All open quotations are closed.

### Privacy rules

- Citizens never see unapproved quotations, and quotations show provider **name only**.
- Provider and citizen phone numbers are revealed to each other only after the advance is paid.
- Staff see invitation details without the citizen's phone until the job is paid.
- Account deletion is a **soft delete**: history of assignments, payments and feedback is preserved. Staff with ongoing assignments cannot be removed. Admins cannot delete or deactivate themselves.
- A rejected staff applicant may re-apply; the application re-opens as `PENDING`.

### What each role sees on its dashboard

The dashboard shows **live numbers and charts from the API** (`GET /users/me/dashboard`), never sample data:

- **Citizen:** my requests, requests waiting for my decision, work in progress, advance paid, feedback still to give.
- **Staff:** new invitations, quotations under review, active and completed jobs, average rating.
- **Manager/Admin:** new requests, quotations to review, completions to review, payments under review, staff applications, advance collected, active staff (and registered users for admins).

The public homepage shows real platform statistics (`GET /departments/public-stats`: completed jobs, active providers, departments, average rating). It stays hidden until the platform has real activity.

### Business-logic verification

The complete flow above was exercised end-to-end against a real PostgreSQL + Redis instance with a mock SSLCommerz gateway (59 live checks, all passing), alongside the backend's automated test suite (34 tests). Covered scenarios include: happy path request → payment → assignment → completion → feedback; duplicate payment sessions; cancel and retry; tampered `val_id`; replayed IPN; forced-status attempts by managers; decline rules; role-scoped dashboards; soft deletes and self-protection.

### Key endpoints added or fixed in this release

| Endpoint | Purpose |
|---|---|
| `PATCH /work-request/:id/decline` | Citizen declines before paying |
| `GET /users/me/dashboard` | Role-aware dashboard numbers |
| `GET /departments/public-stats` | Public homepage statistics |
| `GET /payments` | Payment history (citizens: own; manager/admin: all; `?status=&page=&limit=`) |
| `GET /users/:id` | Admin can now open any user (previously blocked for non-admin accounts, and returned the password hash) |

## Complete Workflow

The following diagram illustrates the platform's primary service lifecycle.

```mermaid
flowchart TD
    A[Citizen creates Work Request] --> B[Select Department]
    B --> C[Manager assigns Category]
    C --> D[Manager invites eligible Staff]
    D --> E{Staff response}

    E -->|Reject| F[Invitation Rejected]
    E -->|Accept| G[Staff submits Quotation]

    G --> H[Manager/Admin reviews Quotation]
    H --> I[Citizen compares approved Quotations]
    I --> J[Citizen selects Quotation]

    J --> K[Citizen pays 15% advance via SSLCommerz]
    K --> L{Payment verified?}

    L -->|No| M[Payment Failed, Pending or Under Review]
    L -->|Yes| N[Assignment Created]

    N --> O[Staff performs work]
    O --> P[Staff uploads attachments]
    P --> Q[Staff submits completion]

    Q --> R[Manager/Admin reviews completion]
    R --> S{Approved?}

    S -->|No| T[Return to ONGOING for corrections]
    T --> O

    S -->|Yes| U[Assignment COMPLETED]
    U --> V[Citizen submits feedback]
```

## Workflow Stages

### 1. Work Request

A Citizen creates a work request and selects the appropriate department.

### 2. Category Assignment

The Manager assigns an appropriate category to the work request to identify the required service and eligible staff.

### 3. Staff Invitation

The Manager invites suitable Staff members based on their assigned categories.

Staff can either accept or reject an invitation.

### 4. Quotation

After accepting an invitation, Staff members can submit quotations containing their proposed service fees.

The Manager/Admin reviews submitted quotations. Approved quotations become eligible for Citizen selection.

The Citizen compares the available approved quotations and selects one.

### 5. Advance Payment

The Citizen pays an advance equal to 15% of the selected quotation through SSLCommerz.

The backend verifies the transaction before treating the payment as successful.

### 6. Assignment Creation

An assignment is created only after successful server-side payment verification.

The newly created assignment starts with the `ONGOING` status.

### 7. Work Execution and Attachments

The assigned Staff member performs the requested work and uploads supporting attachments while the assignment is `ONGOING`.

Files are stored in Cloudinary, while their metadata is maintained in PostgreSQL.

### 8. Completion Submission

After completing the work, Staff members submit it for review.

At least one attachment is required by the completion-submission service.

The assignment status changes to `COMPLETION_SUBMITTED`.

### 9. Completion Review

The Manager/Admin reviews the submitted work.

- **Approved:** The assignment status becomes `COMPLETED`.
- **Correction required:** The assignment returns to `ONGOING`, allowing Staff to make the necessary corrections and resubmit it.

### 10. Feedback

After an assignment reaches `COMPLETED`, the associated Citizen can submit feedback.

Feedback includes a rating from 1 to 5 and an optional comment.

## Assignment Status Flow

The assignment lifecycle supports successful completion and correction workflows.

**Successful completion:**

```text
ONGOING
   |
   v
COMPLETION_SUBMITTED
   |
   v
COMPLETED
```

**Correction workflow:**

```text
ONGOING
   |
   v
COMPLETION_SUBMITTED
   |
   v
ONGOING
   |
   v
Staff makes corrections and resubmits
```

## Work Attachment Rules

- Only the Staff member assigned to the assignment can upload files.
- Uploads are permitted while the assignment is `ONGOING`.
- Citizens, assigned Staff, and authorized Manager/Admin users can view attachments according to backend authorization rules.
- Upload and deletion permissions depend on assignment ownership, status, and service-level restrictions.
- Cloudinary stores the actual files.
- PostgreSQL stores attachment metadata.

## Payment Rules

- The advance payment is 15% of the selected quotation amount.
- SSLCommerz handles the payment transaction.
- Payment verification must happen on the backend.
- An assignment must not be created before successful payment verification.
- Failed, unverified, or pending-review payments must never be treated as successful payments.
- The remaining balance is handled separately according to the project's payment policy.

## Feedback Rules

- Feedback can only be submitted after an assignment reaches `COMPLETED`.
- Only the Citizen associated with the assignment can submit feedback.
- The rating must be an integer between 1 and 5.
- The comment is optional.
- Each assignment can have only one feedback record.
- The `assignmentId` field is unique.

## Project Structure

The backend follows a modular architecture with separate responsibilities for routes, controllers, services, and interfaces.

```text
src/
├── config/
├── lib/
├── middlewares/
├── utils/
└── modules/
    ├── assignment/
    ├── feedback/
    ├── workAttachment/
    ├── workRequest/
    ├── quotation/
    ├── payment/
    ├── staffInvitation/
    ├── staffApplication/
    ├── department/
    ├── category/
    └── ...
```

A typical module follows this structure:

```text
moduleName/
├── moduleName.interface.ts
├── moduleName.service.ts
├── moduleName.controller.ts
└── moduleName.route.ts
```

### Architectural Responsibilities

| Layer | Responsibility |
|---|---|
| Routes | Define API endpoints and apply authentication and authorization middleware. |
| Controllers | Handle HTTP requests and responses. |
| Services | Contain business logic and database operations. |
| Interfaces | Define TypeScript types and payload structures. |

This structure keeps business logic separate from HTTP handling and makes individual modules easier to maintain and extend.

## API Documentation

The API uses the following base prefix:

```text
/api/v1
```

The API documentation is maintained in the following files:

- **API Design:** [`API_DESIGN.md`](./API_DESIGN.md)
- **OpenAPI Specification:** [`openapi.json`](./openapi.json)
- **Postman Collection:** [`NagarLink.postman_collection.json`](./NagarLink.postman_collection.json)
- **Frontend API coverage:** [`API_COVERAGE.md`](./API_COVERAGE.md)

The OpenAPI specification provides a machine-readable API contract, while the Postman collection contains example requests for API testing.

## Frontend Local Setup

Install Node.js and npm, then copy `.env.example` to `.env.local` and set:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_GOOGLE_CLIENT_ID=
```

The API base URL must include `/api/v1`. The Google client ID is public and optional for email/password use. Never put backend secrets in `NEXT_PUBLIC_` variables. `.env*` files are ignored by Git.

Install and run the frontend:

```bash
npm install
npm run dev
```

The frontend runs at `http://localhost:3000`. For release checks and a production server, use `npm run typecheck`, `npm run lint`, `npm run build`, and `npm run start`. Configure the backend's credentialed CORS allowlist for the frontend origin; production origins and cookies must use HTTPS. See [API_COVERAGE.md](./API_COVERAGE.md) for verification limits.

## Backend API Setup Reference

### Prerequisites

Make sure the following tools and services are available:

- Node.js
- npm
- PostgreSQL
- Redis (when required by the configured services)
- Cloudinary account
- SSLCommerz sandbox credentials

### 1. Clone the Repository

```bash
git clone <repository-url>
cd NagarLink-Backend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root and configure the required environment variables.

Example:

```env
PORT=5000

DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public"

REDIS_URL="redis://localhost:6379"

APP_URL="http://localhost:5000"
FRONTEND_URL="http://localhost:3000"

# Optional comma-separated additional browser origins for credentialed CORS.
FRONTEND_ORIGINS=""

JWT_ACCESS_SECRET="replace-with-secret"
JWT_REFRESH_SECRET="replace-with-secret"

CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""

SSL_STORE_ID=""
SSL_STORE_PASSWORD=""
SSL_BASE_URL="https://sandbox.sslcommerz.com"
SSL_IS_LIVE="false"
```

**Important:**

- Use the exact environment variable names expected by the project configuration.
- Replace placeholder values with your own credentials.
- Never commit real secrets or production credentials to version control.
- Keep the SSLCommerz live/sandbox configuration appropriate for the environment.

### 4. Validate and Generate Prisma Client

```bash
npx prisma validate
npx prisma generate
```

### 5. Run Database Migrations

For local development:

```bash
npx prisma migrate dev
```

Use the migration workflow appropriate for your deployment environment.

### 6. Start the Development Server

Run the development script configured in `package.json`. Commonly:

```bash
npm run dev
```

The local API is typically available at:

```text
http://localhost:5000
```

## Security Considerations

- Enforce authentication and role-based authorization on protected endpoints.
- Validate ownership before allowing users to access or modify resources.
- Verify SSLCommerz transactions server-side before marking payments as successful or creating assignments.
- Never expose password hashes or other sensitive authentication data in API responses.
- Keep environment variables and credentials out of version control.
- Validate uploaded file size, MIME type, and content.
- Restrict attachment access to authorized assignment participants and management roles.
- Handle database uniqueness constraints and transaction failures gracefully.
- Protect state-changing operations against concurrent requests where necessary.
- Payment callbacks and IPN endpoints require a publicly accessible backend URL. A local-only `localhost` server cannot directly receive external payment-provider callbacks.

## Development Status

The following modules represent the project's current implementation and development areas:

- Work Request
- Staff Application
- Department and Category
- Staff Invitation
- Quotation
- SSLCommerz Payment
- Assignment
- Work Attachment
- Completion and Review
- Feedback

Implementation and verification status may differ between modules. Refer to the project's development documentation and source code for the latest status.

**Planned for later:** Notification functionality.

## License

A suitable open-source license should be selected and added before public distribution.
