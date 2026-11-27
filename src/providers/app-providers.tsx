"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";
import { Toaster } from "sonner";
import { createQueryClient } from "@/lib/query/query-client";
import { AuthUiHintProvider } from "./auth-ui-hint-provider";

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthUiHintProvider>
        {children}
        <Toaster closeButton position="top-right" />
      </AuthUiHintProvider>
    </QueryClientProvider>
  );
}
