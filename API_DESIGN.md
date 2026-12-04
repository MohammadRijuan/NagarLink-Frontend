# NagarLink API Design & Documentation

This document describes the HTTP API currently defined by the Express route
modules. It is based on the source under `src/modules` and `src/app.ts`.

## 1. Base URL and request conventions

Local base URL:

```text
http://localhost:5000/api/v1
```

For a deployed environment, replace the origin with the deployed API origin.
Unless an endpoint is a payment-provider callback or file upload:

- Send and receive JSON using `Content-Type: application/json`.
- Path IDs are UUIDs.
- Request bodies are validated with strict Zod schemas where indicated below.
  Unknown body fields are rejected.
- Authenticated requests may send the access token as
  `Authorization: Bearer <accessToken>`. The API also reads the `accessToken`
  cookie.
- Browser clients using cookies must send credentials with their requests.

Example:

```http
GET /api/v1/auth/me HTTP/1.1
Host: localhost:5000
Authorization: Bearer <accessToken>
```

## RESTful design and endpoint structure

The API is versioned under `/api/v1` and organized by domain resources:

```text
/api/v1/{resource}
/api/v1/{resource}/{id}
/api/v1/{resource}/{id}/{action}
```

Use HTTP methods to express the operation:

| Method | Intended use |
|---|---|
| `GET` | Read a resource or collection |
| `POST` | Create a resource or start a domain operation |
| `PATCH` | Partially update a resource or perform a state transition |
| `DELETE` | Remove a resource |

Prefer nouns for new resource paths and keep collection paths consistent. The
current API includes legacy/domain-specific action paths such as
`POST /payments/create`, `POST /quotation/select`, and
`PATCH /assignments/:id/review`; these are the implemented paths and must be
used by clients. A future breaking API version could normalize payment creation
to `POST /payments` and model quotation selection as a nested resource, but
those alternative paths are **not implemented**.

## OpenAPI and Postman assets

- [OpenAPI 3.0 specification](./docs/openapi.json) — import into Swagger Editor,
  Swagger UI, or Postman to browse and exercise the API.
- [Postman collection](./NagarLink.postman_collection.json) — authentication,
  administration, workflow, payment, assignment, attachment, and feedback examples.
- [Local Postman environment](./docs/postman/NagarLink.local.postman_environment.json)
  — variable placeholders for a local instance; fill tokens and resource IDs
  after creating the corresponding records.

Import the collection and environment into Postman, choose the local
environment, and provide `email`, `password`, and `departmentId`. After email
verification or login, the collection saves the returned token to
`accessToken`. Use a citizen token for work requests, quotation selection, and
payments; use a staff token to submit quotations. Replace the single
`accessToken` value when switching accounts/roles.

Swagger UI is not currently mounted as an application route. To view the
specification interactively, open it in Swagger Editor or configure a local
Swagger UI instance to load `docs/openapi.json`.

## 2. Authentication and roles

The API uses these roles:

| Role | Typical capabilities |
|---|---|
| `CITIZEN` | Create service requests, select quotations, initiate payment, follow assignments, and submit feedback |
| `STAFF` | Respond to invitations, submit quotations, work on assigned jobs, and upload completion evidence |
| `MANAGER` | Coordinate staff and categories, review work, and manage selected operational resources |
| `ADMIN` | Platform-wide administration |

Most protected endpoints require a valid access token and one of the roles listed
in the endpoint table. Business services may additionally check resource
ownership or assignment membership.

Registration is a two-step process: submit registration details, then verify the
email OTP. OTPs expire after five minutes. Login and email verification return
tokens in the response and set HTTP-only cookies. The refresh endpoint reads the
`refreshToken` cookie.

## 3. Response format

Most endpoints using the shared response helper return:

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Resource retrieved successfully",
  "data": {}
}
```

Paginated list responses may also include:

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Resources retrieved successfully",
  "data": [],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 0,
    "totalPages": 0
  }
}
```

Errors use a common envelope:

```json
{
  "success": false,
  "statusCode": 400,
  "name": "Error",
  "message": "Validation error"
}
```

Validation errors are generally `400`; missing/invalid authentication is `401`;
insufficient role or ownership is `403`; missing resources are commonly `404`;
and business-state conflicts may return `400` or `409`. In development, the
error handler may include additional error and stack details. Production errors
are sanitized.

### Credentialed CORS

Allowed browser origins come from `FRONTEND_URL` and the comma-separated
`FRONTEND_ORIGINS` environment variable. Configure the local frontend origin
(normally `http://localhost:3000`) and the deployed production origin, without
a path or trailing slash. Disallowed browser origins receive no matching CORS
headers and are rejected with `403` when an Origin header is present. The server
never combines `Access-Control-Allow-Origin: *` with credentials. Preflight
requests support `OPTIONS`; required methods and JSON/authorization headers are
allowed. Credentialed actual responses include
`Access-Control-Allow-Credentials: true`.

Payment callbacks are exceptions to the normal JSON response format: success,
failure, and cancellation callbacks redirect the browser to the configured
frontend. The IPN endpoint returns plain text.

## 4. Endpoint reference

`Base path` below is `/api/v1`. Unless an endpoint has a request-body schema
listed, it does not require a JSON body.

### Health

| Method | Path | Access | Request / result |
|---|---|---|---|
| `GET` | `/` | Public | Returns a small JSON health response. |

### Authentication — `/auth`

| Method | Path | Access | Request body / result |
|---|---|---|---|
| `POST` | `/auth/register` | Public | `name`, `email`, `password`; optional `phone`, `division`, `district`, `address`, `postalCode`. Starts email verification and returns `201`. |
| `POST` | `/auth/verify-email` | Public | `email`, six-digit `otp`. Verifies the account and returns user and tokens. |
| `POST` | `/auth/login` | Public | `email`, `password`. Returns access and refresh tokens. |
| `GET` | `/auth/me` | Any authenticated role | Returns the current user's profile. |
| `POST` | `/auth/refresh-token` | Refresh-token cookie | Reads `refreshToken` cookie and returns replacement tokens. |
| `POST` | `/auth/forgot-password` | Public | `email`. Sends a password-reset OTP. |
| `POST` | `/auth/reset-password` | Public | `email`, six-digit `otp`, `newPassword`. |
| `POST` | `/auth/google` | Public | `idToken`. The backend verifies the Google ID token against `GOOGLE_CLIENT_ID` before signing in or registering a citizen. |
| `POST` | `/auth/logout` | Public | Expires the access and refresh authentication cookies. |

Password length is 8–128 characters for registration and reset. Email input is
trimmed, lowercased, and validated.
The registration schema accepts optional location fields, but the current
verification service only persists the name, email, and phone from that
registration payload.

### Users — `/users`

| Method | Path | Access | Request body / result |
|---|---|---|---|
| `GET` | `/users` | `ADMIN` | List users. Supports list query parameters where implemented. |
| `GET` | `/users/all-staffs` | `ADMIN`, `MANAGER` | List staff. Supports list query parameters where implemented. |
| `GET` | `/users/:id` | `ADMIN` | Get a user by UUID. |
| `PATCH` | `/users/:id` | `ADMIN` | Any non-empty subset of `name`, `phone`, `role`, `isActive`, `needPasswordChange`. |
| `DELETE` | `/users/:id` | `ADMIN` | Delete a user. |

`role` is one of `ADMIN`, `MANAGER`, `STAFF`, or `CITIZEN`.

### Staff management — `/staff`

| Method | Path | Access | Request body / result |
|---|---|---|---|
| `GET` | `/staff` | `ADMIN`, `MANAGER` | List staff. Supports list query parameters where implemented. |
| `GET` | `/staff/:id` | `ADMIN`, `MANAGER` | Get staff by UUID. |
| `DELETE` | `/staff/:id` | `ADMIN`, `MANAGER` | Delete staff. |

### Staff applications — `/staff-application`

| Method | Path | Access | Request body / result |
|---|---|---|---|
| `POST` | `/staff-application` | `CITIZEN` | `experience` (integer, 0–80), `experienceDetails`, `division`, `district`, `address`, `postalCode`. |
| `GET` | `/staff-application` | `ADMIN`, `MANAGER` | List applications. Supports list query parameters where implemented. |
| `GET` | `/staff-application/:id` | `ADMIN`, `MANAGER` | Get an application by UUID. |
| `PATCH` | `/staff-application/:id` | `ADMIN` | Set `status` to `PENDING`, `APPROVED`, or `REJECTED`. |
| `DELETE` | `/staff-application/:id` | `ADMIN` | Delete an application. |

### Staff invitations — `/staff-invitation`

| Method | Path | Access | Request body / result |
|---|---|---|---|
| `POST` | `/staff-invitation` | `MANAGER`, `ADMIN` | `requestId`, `staffId` (UUIDs). |
| `GET` | `/staff-invitation` | `MANAGER`, `ADMIN` | List invitations. Supports list query parameters where implemented. |
| `GET` | `/staff-invitation/my-invitations` | `STAFF` | List invitations for the signed-in staff member. |
| `GET` | `/staff-invitation/:id` | `MANAGER`, `ADMIN`, `STAFF` | Get an invitation by UUID. |
| `PATCH` | `/staff-invitation/:id/respond` | `STAFF` | `status`: `ACCEPTED` or `REJECTED`; optional `responseNote`. |
| `DELETE` | `/staff-invitation/:id` | `MANAGER`, `ADMIN` | Delete an invitation. |

### Staff categories — `/staff-category`

| Method | Path | Access | Request body / result |
|---|---|---|---|
| `POST` | `/staff-category/:staffId/categories` | `ADMIN` | `categoryIds`: non-empty array of unique UUIDs. |
| `GET` | `/staff-category/:staffId/categories` | `ADMIN`, `MANAGER` | List categories assigned to a staff member. |
| `DELETE` | `/staff-category/:staffId/categories/:categoryId` | `ADMIN` | Remove a category assignment. |

### Work requests — `/work-request`

| Method | Path | Access | Request body / result |
|---|---|---|---|
| `POST` | `/work-request` | `CITIZEN` | `title`, `description`, `division`, `city`, `address`, `postalCode`, `phone`, `departmentId`. |
| `GET` | `/work-request` | `CITIZEN`, `MANAGER`, `ADMIN` | List work requests; results are subject to role/ownership rules. Supports list query parameters where implemented. |
| `GET` | `/work-request/:id` | `CITIZEN`, `MANAGER`, `ADMIN` | Get a request by UUID, subject to ownership/role rules. |
| `PATCH` | `/work-request/:id` | `CITIZEN` | Any non-empty subset of `title`, `description`, `division`, `city`, `postalCode`, `phone`. |
| `PATCH` | `/work-request/:id/status` | `MANAGER`, `ADMIN` | `status` and optional `rejectionReason`. |
| `DELETE` | `/work-request/:id` | `CITIZEN` | Delete an owned request only while its status is `PENDING`. |

`GET /work-request/:id` returns the real WorkRequest fields currently stored and
exposed by Prisma:

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Single Work request data retrieved successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "Repair a damaged road",
    "description": "There is a large pothole at the main junction.",
    "division": "Dhaka",
    "city": "Dhaka",
    "address": "Example address",
    "postalCode": "1207",
    "phone": "01700000000",
    "approvedFee": null,
    "status": "PENDING",
    "rejectionReason": null,
    "selectedQuotationId": null,
    "createdAt": "2026-12-02T12:00:00.000Z",
    "updatedAt": "2026-12-02T12:00:00.000Z",
    "citizen": {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "name": "Citizen Name",
      "role": "CITIZEN"
    },
    "department": {
      "id": "550e8400-e29b-41d4-a716-446655440002",
      "name": "Public Works"
    },
    "quotations": [],
    "staffInvitations": [],
    "payments": []
  }
}
```

The response nests `department` and does not expose `departmentId` or
`citizenId`. The citizen owner can see `phone`; Manager and Admin responses
omit `phone`. The endpoint does not expose a category field.

Citizen ownership and visibility are enforced: a Citizen receives `403` when
accessing another Citizen's request, while an unknown ID receives `404`.

Deletion behavior is:

- Success: `200` with the deleted work request and nested `department`.
- Missing request: `404` with the standardized error envelope.
- Request owned by another Citizen: `403`.
- Request with status other than `PENDING`: `400`.

The existing implementation does not permit `REQUESTED` deletion. Status
`PENDING` is the only deletable status.

Status values accepted by the status-update schema are:
`PENDING`, `REQUESTED`, `ACCEPTED`, `CITIZEN_ACCEPTED`, `CITIZEN_DECLINED`,
`ADVANCE_PAID`, `ASSIGNED`, `COMPLETED`, and `REJECTED`.

These are the actual backend enum values. `PENDING` is the initial status.
Manager/Admin may call `PATCH /work-request/:id/status`, but the current
service only allows an update while the request is still `PENDING`; after that,
it returns `400`. The service accepts any enum value from the status schema
for that one permitted transition. It does not currently implement a broader
per-status transition state machine. `REJECTED` requires `rejectionReason`;
all other supplied statuses clear any existing rejection reason.

### Departments — `/departments`

| Method | Path | Access | Request body / result |
|---|---|---|---|
| `POST` | `/departments` | `ADMIN` | `name` (trimmed, 1–100 characters). |
| `GET` | `/departments` | `CITIZEN`, `MANAGER`, `ADMIN` | List departments for authenticated discovery. |
| `GET` | `/departments/:id` | `CITIZEN`, `MANAGER`, `ADMIN` | Get a department by UUID. |
| `PATCH` | `/departments/:id` | `ADMIN` | `name` (trimmed, 1–100 characters). |
| `DELETE` | `/departments/:id` | `ADMIN` | Delete a department. |

The department list returns only:

```json
{
  "success": true,
  "statusCode": 200,
  "message": "All Department retrieved successfully",
  "data": [
    { "id": "550e8400-e29b-41d4-a716-446655440000", "name": "Public Works" }
  ]
}
```

The Department model has no active/inactive field; all department records are
returned and there is no inactive filtering.

### Categories — `/categories`

| Method | Path | Access | Request body / result |
|---|---|---|---|
| `POST` | `/categories` | `ADMIN` | `name`, `departmentId` (UUID). |
| `GET` | `/categories` | `ADMIN`, `MANAGER` | List categories. |
| `GET` | `/categories/department/:departmentId` | `ADMIN`, `MANAGER` | List categories in a department. |
| `GET` | `/categories/:id` | `ADMIN`, `MANAGER` | Get a category by UUID. |
| `PATCH` | `/categories/:id` | `ADMIN` | `name`, `departmentId` (UUID). |
| `DELETE` | `/categories/:id` | `ADMIN` | Delete a category. |

### Quotations — `/quotation`

| Method | Path | Access | Request body / result |
|---|---|---|---|
| `POST` | `/quotation` | `STAFF` | `requestId` (UUID), `proposedFee` (positive finite number). |
| `POST` | `/quotation/select` | `CITIZEN` | `quotationId` (UUID). Selects an administratively approved quotation; it does not itself call the payment gateway. |
| `GET` | `/quotation` | `ADMIN`, `MANAGER` | List all quotations. Supports `page`, `limit`, and `status`. |
| `GET` | `/quotation/my-quotations` | `STAFF` | List quotations owned by the authenticated Staff user. Supports `page`, `limit`, `status`, `sortBy`, and `sortOrder`. |
| `GET` | `/quotation/:id` | `STAFF`, `ADMIN`, `MANAGER` | Get a quotation by UUID. |
| `PATCH` | `/quotation/:id` | `STAFF` | `proposedFee` (positive number) only. Staff cannot change `status`. |
| `PATCH` | `/quotation/:id/status` | `ADMIN`, `MANAGER` | Set `status` to `PENDING`, `APPROVED`, or `REJECTED`. |
| `DELETE` | `/quotation/:id` | `ADMIN` | Delete a quotation. |

Staff quotation creation requires:

1. An existing work request.
2. Work-request status exactly `REQUESTED`.
3. An invitation for the authenticated Staff user.
4. Invitation status exactly `ACCEPTED`.
5. No existing quotation by that Staff user for the request.

These conditions are enforced by the service and the Prisma
`@@unique([requestId, staffId])` constraint remains intact.

Staff-owned listing returns only quotations where `staffId` equals the
authenticated user. It returns the same paginated envelope convention:

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Staff quotations retrieved successfully",
  "data": [],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 0,
    "totalPages": 0
  }
}
```

Current quotation status behavior:

- Quotation values are `PENDING`, `APPROVED`, and `REJECTED`.
- Manager/Admin may set any of these values, but only while the quotation is
  `PENDING`.
- Citizen selection accepts only `APPROVED`.
- Selection atomically reserves the work request, sets its status to
 `CITIZEN_ACCEPTED`, keeps the selected quotation at `APPROVED`, and rejects
 other `PENDING` or `APPROVED` quotations for the request.

Administrative approval is now the distinction: Manager/Admin reviews a
quotation from `PENDING` and may set it to `APPROVED` or `REJECTED`.
`APPROVED` means the quotation is eligible for Citizen selection.
Citizen selection does not change an already-approved quotation to a
different status. It selects it and transitions the work request to
`CITIZEN_ACCEPTED`.

The all-quotation service currently returns `{ data, meta }`, while the
controller passes that object as the success envelope's `data` field. This is
inconsistent with list endpoints that return `data` and `meta` at the top level.
The recommended contract is to standardize the top-level success response to
`data` plus `meta`; this requires an explicit client-compatibility decision
before changing the existing all-quotation controller/service shape.

### Payments — `/payments`

| Method | Path | Access | Request body / result |
|---|---|---|---|
| `POST` | `/payments/create` | `CITIZEN` | `requestId` (UUID). Creates an SSLCommerz session and returns `paymentId`, `amount`, and `paymentUrl`. |
| `POST` | `/payments/success` | SSLCommerz callback | Receives gateway callback data, validates the transaction with SSLCommerz, then redirects to the frontend payment result page. |
| `POST` | `/payments/failure` | SSLCommerz callback | Processes a failed transaction and redirects to the frontend. |
| `POST` | `/payments/cancel` | SSLCommerz callback | Processes a cancelled transaction and redirects to the frontend. |
| `POST` | `/payments/ipn` | SSLCommerz server-to-server callback | Processes the IPN and returns plain text `IPN received`. |
| `PATCH` | `/payments/:id/approve` | `ADMIN`, `MANAGER` | Approves a payment held for review. |
| `GET` | `/payments/:id` | `CITIZEN`, `ADMIN`, `MANAGER` | Retrieve a payment, subject to ownership/role rules. |

Payment creation requires a selected quotation and an eligible work request.
The initial amount is 15% of the selected quotation and must be at least
10 BDT. Payment callbacks are not authenticated with a user token; transaction
status must be verified server-side before the work is treated as paid. Do not
use callback payloads alone as proof of payment.

The callback URLs are built from `APP_URL` as
`{APP_URL}/api/v1/payments/{success|failure|cancel|ipn}`. Configure `APP_URL` as
the public backend origin, without an extra `/api/v1` suffix. Browser redirects
use `FRONTEND_URL` and the paths `/payment/success`, `/payment/failed`,
`/payment/cancelled`, or `/payment/under-review`.

There is currently no retry-payment route registered in `payment.route.ts`.

### Assignments — `/assignments`

| Method | Path | Access | Request body / result |
|---|---|---|---|
| `GET` | `/assignments` | `CITIZEN`, `STAFF`, `MANAGER`, `ADMIN` | List assignments visible to the signed-in user. |
| `GET` | `/assignments/:id` | `CITIZEN`, `STAFF`, `MANAGER`, `ADMIN` | Get an assignment by UUID, subject to participation/role rules. |
| `PATCH` | `/assignments/:id/submit-completion` | `STAFF` | No body schema; assigned staff submits completion for review. The service requires at least one attachment. |
| `PATCH` | `/assignments/:id/review` | `MANAGER`, `ADMIN` | `status`: `COMPLETED` to approve or `ONGOING` to request corrections. |

### Work attachments — `/work-attachments`

The route module declares the following operations:

| Method | Declared path | Access | Request body / result |
|---|---|---|---|
| `POST` | `/work-attachments/assignments/:assignmentId` | `STAFF` | Multipart form upload with file field `file`. |
| `GET` | `/work-attachments/assignments/:assignmentId` | `CITIZEN`, `STAFF`, `MANAGER`, `ADMIN` | List attachments for an assignment. |
| `GET` | `/work-attachments/:id` | `CITIZEN`, `STAFF`, `MANAGER`, `ADMIN` | Get an attachment by UUID. |
| `DELETE` | `/work-attachments/:id` | `STAFF`, `MANAGER`, `ADMIN` | Delete an attachment, subject to assignment/business rules. |

### Feedback — `/feedback`

The feedback route module declares:

| Method | Declared path | Access | Request body / result |
|---|---|---|---|
| `POST` | `/feedback` | `CITIZEN` | `assignmentId` (UUID), `rating` (integer 1–5), optional `comment` (up to 2000 characters). |
| `GET` | `/feedback/my-feedback` | `CITIZEN` | List feedback submitted by the signed-in citizen. |
| `GET` | `/feedback/staff/:staffId` | `STAFF`, `MANAGER`, `ADMIN` | Get feedback for a staff member. |
| `GET` | `/feedback` | `MANAGER`, `ADMIN` | List all feedback. |

The service requires the assignment to be completed and limits each assignment
to one feedback record.

## 5. List query parameters

Several list services support some or all of these query parameters:

| Parameter | Meaning | Default where implemented |
|---|---|---|
| `page` | One-based page number | `1` |
| `limit` | Page size | `10` |
| `sortBy` | Sort field | `createdAt` |
| `sortOrder` | Sort direction | `desc` |
| `searchTerm` | Search text | No search filter |

Pagination and sorting are used by selected user, staff, staff-application,
work-request, quotation, and staff-invitation list operations. `searchTerm` is
implemented only by some of those lists; for example, quotation listing does
not currently apply it. Query parameters are not currently validated by the
shared Zod middleware, and supported fields can vary by operation.

Work-request list query behavior is:

- `page`: one-based page number, default `1`.
- `limit`: page size, default `10`.
- `sortBy`: Prisma work-request field name, default `createdAt`.
- `sortOrder`: `asc` or `desc`, default `desc`.
- `searchTerm`: case-insensitive match in `title` or `description`.
- `status`: exact `WorkStatus` enum value.

Citizens receive only their own work requests. Manager and Admin receive the
unfiltered work-request collection subject to the pagination parameters.

## 6. Core request examples

Select a quotation as the citizen who owns the work request:

```http
POST /api/v1/quotation/select HTTP/1.1
Host: localhost:5000
Authorization: Bearer <citizenAccessToken>
Content-Type: application/json

{
  "quotationId": "<quotation-uuid>"
}
```

Then create an SSLCommerz payment session for the selected request:

```http
POST /api/v1/payments/create HTTP/1.1
Host: localhost:5000
Authorization: Bearer <citizenAccessToken>
Content-Type: application/json

{
  "requestId": "<work-request-uuid>"
}
```

The successful response's `data.paymentUrl` is the gateway URL to open. The
backend—not the browser—verifies the SSLCommerz transaction before creating the
assignment.

## 7. Typical workflow

1. Register with `POST /auth/register`, then verify the email with
   `POST /auth/verify-email`.
2. Create a request with `POST /work-request`.
3. Staff applies/gets approved as appropriate, receives an invitation, and
   submits a quotation with `POST /quotation`.
4. The citizen selects a quotation using `POST /quotation/select`.
5. The citizen creates the advance-payment session with
   `POST /payments/create` and opens the returned `paymentUrl`.
6. SSLCommerz calls the configured success/failure/cancel and IPN endpoints.
   The backend verifies payment server-to-server before marking it paid and
   creating the assignment.
7. Assigned staff performs the work, uploads evidence, then calls
   `PATCH /assignments/:id/submit-completion`.
8. A manager/admin approves or requests corrections with
   `PATCH /assignments/:id/review`.
9. The citizen submits feedback for the completed assignment.

## 8. Current implementation notes

- `POST /auth/google` verifies the Google ID token and creates or links a citizen account.
- A retry-payment endpoint is not registered in the current payment router.
