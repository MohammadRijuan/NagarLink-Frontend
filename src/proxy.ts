import { NextResponse, type NextRequest } from "next/server";

const paymentReturnPaths = new Set([
  "/payment/success",
  "/payment/under-review",
  "/payment/failed",
  "/payment/cancelled",
]);

export function proxy(request: NextRequest) {
  if (
    request.method !== "POST" ||
    !paymentReturnPaths.has(request.nextUrl.pathname)
  ) {
    return NextResponse.next();
  }

  // Payment return pages are UI routes. Convert gateway POST/307 returns to a
  // same-origin GET and discard callback parameters; the API remains the only
  // source of truth for payment status.
  const destination = request.nextUrl.clone();
  destination.search = "";
  const response = NextResponse.redirect(destination, 303);
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export const config = {
  matcher: [
    "/payment/success",
    "/payment/under-review",
    "/payment/failed",
    "/payment/cancelled",
  ],
};
