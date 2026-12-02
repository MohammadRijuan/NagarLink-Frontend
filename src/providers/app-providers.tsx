"use client";

import { GoogleOAuthProvider } from "@react-oauth/google";
import { QueryClientProvider } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";
import { Toaster } from "sonner";
import { createQueryClient } from "@/lib/query/query-client";
import { AosProvider } from "@/providers/aos-provider";
import { AuthProvider } from "@/providers/auth-provider";

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient);
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  return (
    <QueryClientProvider client={queryClient}>
      {googleClientId ? (
        <GoogleOAuthProvider clientId={googleClientId}>
          <AosProvider>
            <AuthProvider>{children}</AuthProvider>
          </AosProvider>
        </GoogleOAuthProvider>
      ) : (
        <AosProvider>
          <AuthProvider>{children}</AuthProvider>
        </AosProvider>
      )}
      <Toaster richColors position="top-right" closeButton />
    </QueryClientProvider>
  );
}
