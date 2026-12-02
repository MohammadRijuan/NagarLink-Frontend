"use client";

import { useMutation } from "@tanstack/react-query";
import { submitStaffApplication } from "@/api/staff-application.api";

export function useSubmitStaffApplication() {
  return useMutation({ mutationFn: submitStaffApplication });
}
