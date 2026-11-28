# NagarLink — Digital Civic Service Platform

**NagarLink** is a digital civic service platform designed to bridge the gap between citizens who need local services and skilled service providers who deliver them. It provides a centralized ecosystem for managing civic service requests, coordinating departments, assigning professionals, handling quotations and payments, and monitoring service delivery from initiation to completion.

By digitizing the entire service lifecycle, NagarLink makes civic services more accessible, transparent, structured, and efficient.

---

## Overview

Traditional service management often relies on informal communication, fragmented coordination, and limited visibility into the progress of service requests. NagarLink addresses these challenges by introducing a structured digital workflow where citizens can request services, departmental managers can coordinate service providers, professionals can respond to service opportunities, and administrators can oversee the platform.

The platform is built around a role-based workflow that connects all stakeholders through a single system, ensuring that each request moves through a defined process with appropriate authorization, accountability, and status tracking.

---

## Key Features

- Secure authentication and account management
- Email-based OTP verification
- Google authentication
- Role-based dashboards
- Citizen service request submission and management
- Department and category-based service organization
- Manager request review and coordination
- Staff discovery and eligibility management
- Staff invitation and response workflow
- Service quotation submission and comparison
- Quotation selection
- Online advance payment integration with SSLCommerz
- Staff assignment and service tracking
- Service completion submission with supporting evidence
- Manager completion verification
- Citizen feedback and rating
- Administrative platform management
- Responsive interface for desktop, tablet, and mobile devices

---

## User Roles

NagarLink supports four primary roles, each with dedicated responsibilities and permissions.

### 1. Citizen

Citizens are the primary service requesters.

They can:

- Register and verify their accounts.
- Log in using credentials or Google authentication.
- Explore available departments and service categories.
- Submit civic service requests.
- Provide service location and request details.
- Upload relevant attachments.
- View and manage submitted requests.
- Track request status and progress.
- View service provider invitations and quotations where applicable.
- Compare quotations from service providers.
- Select a preferred quotation.
- Pay the required advance payment.
- View assigned service provider information after payment verification.
- Track service completion.
- Review completed services.
- Submit feedback and ratings.

### 2. Manager

Managers oversee service requests within their assigned departments.

They can:

- Access department-specific dashboards.
- View incoming service requests.
- Review request details and requirements.
- Manage departmental request queues.
- Identify eligible service providers.
- Send service invitations to qualified staff.
- Track invitation responses.
- Monitor quotations submitted by service providers.
- Review service progress.
- Verify submitted completion reports.
- Manage service delivery within their department.

### 3. Staff

Staff members are service providers responsible for handling requests and delivering services.

They can:

- Register and maintain their professional profiles.
- Specify service categories and areas of expertise.
- Receive service invitations.
- Accept or reject invitations.
- Review citizen service requirements.
- Submit service quotations.
- View accepted quotations and assignments.
- Access authorized citizen contact information.
- Manage assigned service tasks.
- Update service progress.
- Submit completion reports and supporting evidence.

### 4. Admin

Administrators oversee the platform and maintain the operational structure.

They can:

- Monitor overall platform activity.
- Manage users and roles.
- Manage departments.
- Manage service categories.
- Review and maintain platform data.
- Monitor requests, staff participation, and service workflows.
- Maintain administrative oversight of the system.

---

## Service Workflow

NagarLink follows a structured lifecycle to ensure that each service request is properly processed.

<box border radius="xl" padding={3} gap={1}>
  <title size="lg">End-to-End Service Lifecycle</title>
  <row align=center gap={1}>
    <box background="#E8F2FF" radius="md" padding={2} flex="1" theme="light">
      <text color="#1D4ED8" weight="medium" textAlign="center">01</text>
      <text color="#1D4ED8" weight="medium" textAlign="center" size="sm">Request</text>
    </box>
    <icon name="arrow-right" color="secondary"/>
    <box background="#E8F2FF" radius="md" padding={2} flex="1" theme="light">
      <text color="#1D4ED8" weight="medium" textAlign="center">02</text>
      <text color="#1D4ED8" weight="medium" textAlign="center" size="sm">Review</text>
    </box>
    <icon name="arrow-right" color="secondary"/>
    <box background="#E8F2FF" radius="md" padding={2} flex="1" theme="light">
      <text color="#1D4ED8" weight="medium" textAlign="center">03</text>
      <text color="#1D4ED8" weight="medium" textAlign="center" size="sm">Quotation</text>
    </box>
  </row>
  <row align=center gap={1}>
    <box background="#E8F7EF" radius="md" padding={2} flex="1" theme="light">
      <text color="#168044" weight="medium" textAlign="center">04</text>
      <text color="#168044" weight="medium" textAlign="center" size="sm">Payment</text>
    </box>
    <icon name="arrow-right" color="secondary"/>
    <box background="#E8F7EF" radius="md" padding={2} flex="1" theme="light">
      <text color="#168044" weight="medium" textAlign="center">05</text>
      <text color="#168044" weight="medium" textAlign="center" size="sm">Assignment</text>
    </box>
    <icon name="arrow-right" color="secondary"/>
    <box background="#E8F7EF" radius="md" padding={2} flex="1" theme="light">
      <text color="#168044" weight="medium" textAlign="center">06</text>
      <text color="#168044" weight="medium" textAlign="center" size="sm">Completion</text>
    </box>
  </row>
</box>

### Step 1 — Service Request Submission

A citizen selects a department and service category, describes the problem, provides location details, and submits a service request.

The request is stored and made available to the responsible department.

### Step 2 — Departmental Review

The assigned manager reviews the request, verifies the requirements, and identifies eligible service providers based on their expertise, availability, and relevant eligibility criteria.

### Step 3 — Staff Invitation and Quotation

The manager invites qualified service providers to review the request.

Invited staff members can accept or reject the invitation. Interested providers submit quotations containing their proposed service cost and relevant details.

Citizens can review and compare available quotations before selecting a preferred provider.

### Step 4 — Advance Payment

After selecting a quotation, the citizen proceeds to online payment through SSLCommerz.

The platform requires a 15% advance payment based on the selected quotation, subject to the backend's payment rules.

Payment status is verified through the backend before the request advances to the next stage.

### Step 5 — Service Assignment

Following verified payment, the selected service provider is assigned to the request.

Authorized contact information is disclosed to the citizen and assigned staff member according to the platform's payment and access-control rules.

### Step 6 — Service Delivery

The assigned staff member performs the requested service and updates the service progress through the platform.

### Step 7 — Completion and Verification

The staff member submits a completion report and supporting evidence when required.

The manager reviews the submitted work and verifies whether the service has been completed satisfactorily.

### Step 8 — Feedback

After completion, the citizen can provide feedback and a rating based on their experience.

This feedback helps improve service quality, accountability, and future provider evaluation.

---

## Application Modules

### Authentication & Authorization

The authentication system provides secure access and user identity management.

Features include:

- Email and password authentication.
- OTP-based email verification.
- Google OAuth authentication.
- Session restoration.
- Access control based on roles.
- Secure cookie-based authentication.
- Session refresh.
- Logout and session invalidation.
- Protected routes.

### Citizen Service Management

The citizen module manages the entire request lifecycle from submission to completion.

Features include:

- Service request creation.
- Department and category selection.
- Request details and attachments.
- Request history.
- Request details view.
- Status timeline.
- Quotation management.
- Payment.
- Assignment information.
- Completion tracking.
- Feedback.

### Department Management

The department module organizes civic services into operational units.

Examples:

- Water and sanitation.
- Electricity and utilities.
- Maintenance services.
- Infrastructure-related services.

Each department can maintain relevant service categories and organize requests according to its operational responsibilities.

### Staff Management

The staff module manages service provider information and participation.

Features include:

- Professional profiles.
- Skills and service categories.
- Staff eligibility.
- Invitations.
- Invitation responses.
- Quotations.
- Assignments.
- Progress updates.
- Completion reports.

### Quotation Management

The quotation system facilitates transparent service selection.

Citizens can:

- Review provider quotations.
- Compare proposed costs.
- Examine available service details.
- Select a preferred provider.

Managers can monitor quotation activity within their departments.

### Payment Management

NagarLink integrates SSLCommerz for online advance payment processing.

The payment system handles:

- Selected quotation payment initiation.
- Advance payment calculation.
- Gateway redirection.
- Success and failure callbacks.
- Payment status verification.
- Pending payment handling.
- Payment confirmation.
- Payment-related request transitions.

Payment confirmation is validated by the backend rather than trusted solely from frontend redirects.

### Assignment & Completion Management

This module manages service delivery after payment confirmation.

Features include:

- Staff assignment.
- Assignment details.
- Service progress updates.
- Completion submission.
- Supporting evidence.
- Manager verification.
- Citizen completion view.

### Feedback System

The feedback module enables citizens to evaluate completed services.

It supports feedback and rating workflows that contribute to service quality monitoring and accountability.

### Administration

The administrative module provides centralized platform oversight.

It supports user management, role administration, departmental organization, service category management, and system monitoring.

---

## Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| Next.js | React framework and application routing |
| TypeScript | Type safety and maintainable application development |
| Tailwind CSS | Utility-first styling |
| shadcn/ui | Reusable UI component system |
| Base UI | Accessible component primitives |
| Lucide | Icons |
| TanStack Query | Server state and API data management |
| TanStack Form | Form state management |
| Zod | Schema validation |
| ofetch | HTTP client |
| Sonner | Notifications |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | Runtime environment |
| Express.js | REST API framework |
| TypeScript | Backend development |
| Prisma | ORM and database access |
| PostgreSQL | Relational database |
| Redis | Caching and temporary data management |

### Authentication & Integrations

- HTTP-only cookie authentication
- Google OAuth
- Email OTP verification
- SSLCommerz payment gateway

---

## System Architecture

NagarLink uses a client-server architecture with a Next.js frontend and an independently deployed backend REST API.

<box border radius="xl" padding={3} gap={1}>
  <box background="surface-tertiary" border radius="lg" padding={3} align="center">
    **Client Application**

    <caption>Next.js · TypeScript · Tailwind CSS</caption>
  </box>
  <row justify="center">
    <icon name="arrow-down-up" color="secondary" size="xl"/>
  </row>
  <box background="surface" border radius="lg" padding={3} align="center">
    **Frontend Application Layer**

    <caption>Routes · Components · Forms · Query Hooks · API Services</caption>
  </box>
  <row justify="center">
    <icon name="arrow-down-up" color="secondary" size="xl"/>
  </row>
  <box background="surface-tertiary" border radius="lg" padding={3} align="center">
    **REST API**

    <caption>Express.js · Authentication · Authorization · Business Logic</caption>
  </box>
  <row justify="center">
    <icon name="arrow-down-up" color="secondary" size="xl"/>
  </row>
  <grid columns={2} gap={2}>
    <grid-item>
      <box border radius="lg" padding={3} align="center">
        **PostgreSQL**

        <caption>Persistent relational data</caption>
      </box>
    </grid-item>
    <grid-item>
      <box border radius="lg" padding={3} align="center">
        **Redis**

        <caption>Temporary data and caching</caption>
      </box>
    </grid-item>
  </grid>
</box>

### Architectural Principles

- Separation of frontend and backend responsibilities.
- Modular feature organization.
- Reusable UI components.
- Centralized API communication.
- Server-state management through TanStack Query.
- Schema-based form validation.
- Backend-enforced authentication and authorization.
- Role-aware interfaces.
- Scalable and maintainable code structure.

---

## Frontend Structure

The frontend follows a modular architecture that separates application routing, reusable UI, feature logic, data fetching, validation, and shared utilities.

```text
src/
├── app/
│   ├── (auth)/
│   ├── (dashboard)/
│   │   ├── citizen/
│   │   ├── manager/
│   │   ├── staff/
│   │   └── admin/
│   └── ...
├── components/
│   ├── ui/
│   └── shared/
├── features/
│   ├── auth/
│   ├── work-request/
│   ├── department/
│   ├── category/
│   ├── staff/
│   ├── quotation/
│   ├── payment/
│   ├── assignment/
│   └── feedback/
├── hooks/
├── lib/
├── providers/
└── types/
```

### Layer Responsibilities

- **App layer:** Routing, layouts, and page composition.
- **Feature layer:** Domain-specific UI, services, hooks, schemas, and types.
- **Component layer:** Reusable UI primitives and shared components.
- **Hooks:** Reusable application behavior.
- **Lib:** API clients, utilities, and common logic.
- **Providers:** Context providers and application-level configuration.
- **Types:** Shared TypeScript definitions.

---

## API Integration

The frontend communicates with the backend using a centralized HTTP client.

```

The API layer provides:

- Centralized request configuration.
- Cookie-based credentials.
- Consistent API error handling.
- Authentication-aware requests.
- Query-based server state management.
- Cache invalidation after mutations.
- Reusable feature-specific API services.

TanStack Query manages server data, including fetching, caching, synchronization, pagination, mutations, and invalidation.

---

## Security

Security is integrated throughout the application architecture.

- HTTP-only cookies for authentication.
- Backend-verified sessions.
- Role-based route protection.
- Server-enforced permissions.
- Department-level access restrictions.
- Protected citizen and staff information.
- Payment verification through backend APIs.
- Controlled disclosure of contact information.
- Input validation using Zod.
- Secure handling of authentication and payment states.

Frontend authorization is used for interface control, while the backend remains responsible for enforcing access permissions and protecting sensitive operations.

---

## UI & UX

NagarLink is designed around a clean, accessible, and responsive interface.

- Responsive desktop and mobile layouts.
- Role-specific dashboard navigation.
- Consistent visual design system.
- Reusable components.
- Accessible forms and controls.
- Clear status indicators.
- Loading skeletons.
- Empty states.
- Error recovery and retry mechanisms.
- Toast notifications.
- Optimized navigation and interaction patterns.

The dashboard shell remains lightweight and responsive while dynamic data is loaded independently.

---

## Installation & Development

### Prerequisites

- Node.js (LTS)
- npm
- Git

### Clone the repository

```bash
git clone <repository-url>
cd NagarLink-Frontend
```

### Install dependencies

```bash
npm install
```


Configure the appropriate values for your environment.

### Start development server

```bash
npm run dev
```

Visit:

```text
http://localhost:3000
```

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Builds the production application |
| `npm run lint` | Runs ESLint |
| `npm run typecheck` | Runs TypeScript validation |

---

## Deployment

The frontend is designed for deployment on platforms supporting Next.js applications, including Vercel.

Deployment requires:

- Configured environment variables.
- Production backend API URL.
- Google OAuth configuration.
- Correct backend CORS configuration.
- HTTPS.
- Proper cookie and authentication settings.

The backend and frontend are deployed independently, allowing each application to be maintained and scaled separately.

---

## Future Scalability

NagarLink's modular architecture provides a foundation for future expansion, including:

- Real-time request updates.
- Automated provider recommendations.
- Smart service-provider matching.
- Geographic service mapping.
- Advanced analytics.
- Department performance monitoring.
- Automated notification systems.
- Mobile application integration.
- AI-powered service classification and request assistance.

---

## Vision

NagarLink aims to transform how local services are requested, coordinated, and delivered by building a connected ecosystem that prioritizes accessibility, transparency, accountability, and efficiency.

By connecting citizens, departments, managers, and skilled professionals through a unified digital platform, NagarLink envisions a more organized and responsive service delivery experience.

---

**NagarLink — Connecting people with the services they need.**
