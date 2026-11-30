"use client";

import Link from "next/link";
import { getVerifiedCurrentUser, useCurrentUser } from "../hooks/use-auth";

interface PostRequestCtaProps {
  className?: string;
}

/**
 * A guest or a citizen can post a service request; a manager, staff or
 * admin account has no reason to, so the CTA hides itself for those roles
 * rather than sending them into a flow meant for citizens.
 */
export function PostRequestCta({ className }: PostRequestCtaProps) {
  const userQuery = useCurrentUser();
  const user = getVerifiedCurrentUser(userQuery);

  if (user && user.role !== "CITIZEN") {
    return null;
  }

  const href = user ? "/citizen/requests/new" : "/login";

  return (
    <Link
      className={
        className ??
        "inline-flex min-h-11 items-center justify-center rounded-sm bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#12584f]"
      }
      href={href}
    >
      Post a service request
    </Link>
  );
}
