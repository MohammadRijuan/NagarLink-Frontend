# SSLCommerz callback and return configuration

This frontend starts checkout through the backend payment-session endpoint. The
browser must navigate to the exact `data.paymentUrl` returned by
`POST /api/v1/payments/create`. It must not construct an SSLCommerz URL or call
provider callback endpoints.

## Documented backend configuration

The API documentation says the backend builds provider callback URLs from
`APP_URL`, which must be the publicly reachable backend origin without an
`/api/v1` suffix:

| Callback | Backend path |
|---|---|
| Success | `/api/v1/payments/success` |
| Failure | `/api/v1/payments/failure` |
| Cancellation | `/api/v1/payments/cancel` |
| IPN | `/api/v1/payments/ipn` |

The documented frontend base is `FRONTEND_URL`. The API design lists these
frontend destinations:

| Result | Frontend path |
|---|---|
| Success | `/payment/success` |
| Failure | `/payment/failed` |
| Cancellation | `/payment/cancelled` |
| Under review | `/payment/under-review` |

The frontend API origin remains configured by
`NEXT_PUBLIC_API_BASE_URL`; no SSLCommerz credentials belong in frontend
environment variables.

## Result-page payment reference

The verified backend redirects to the four frontend paths above **without
query parameters and without a payment ID**. After a payment session is
successfully created, the frontend retains only its returned payment ID in
same-tab `sessionStorage` under `nagarlink.paymentId.v1`. The ID is not placed
in the URL. The frontend retrieves the authoritative record using
`GET /api/v1/payments/:id` when the user returns.

The retained ID remains available for page refreshes and subsequent visits in
that tab. It is replaced only after another payment session is successfully
created, and otherwise expires when the tab session ends. Tokens, credentials,
and gateway data are never stored there. A missing/invalid ID or unavailable
storage is shown as a retrieval limitation; the result route itself is never
treated as payment proof.

The payment result pages accept browser `GET` requests. The frontend Proxy
converts an unexpected `POST` to one of these exact paths into a same-origin
`303` `GET`, dropping callback query parameters and request bodies. This is a
compatibility fallback for gateways or backend redirects that preserve the
callback method; it never verifies or changes payment state. The backend must
still validate the transaction and persist its status before redirecting.

## Payment detail and review

`GET /api/v1/payments/:id` returns the Payment record in `data`, including the
persisted status, optional `gatewayResponse.reviewRequired`, and related
`request`. The persisted status values are `PENDING`, `PAID`, `FAILED`, and
`REFUNDED`. A payment is under review only when it is `PENDING` and the optional
review flag is exactly `true`.

`PATCH /api/v1/payments/:id/approve` is for ADMIN/MANAGER and is valid only for
that review-required state. Its documented success response has
`data.success === true`. No payment collection endpoint exists. ADMIN/MANAGER
discover payment IDs from the `payments` array on a work-request detail
response, then open the payment detail route. The frontend does not create a
payment list endpoint or dashboard.

The backend remains responsible for SSLCommerz validation, status transitions,
and assignment creation/reuse after approval.
