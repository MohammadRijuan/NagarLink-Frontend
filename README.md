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
