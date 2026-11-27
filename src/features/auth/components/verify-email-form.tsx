"use client";

import { useForm } from "@tanstack/react-form";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api/errors";
import { getDashboardRoute } from "@/lib/auth/roles";
import { useVerifyEmail } from "../hooks/use-auth";
import { verifyEmailSchema } from "../schemas/verify-email-schema";
import { getValidationMessage } from "../utils/validation-message";

function getErrorMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : "Your email could not be verified. Please try again.";
}

export function VerifyEmailForm() {
  const [serverError, setServerError] = useState<string | null>(null);
  const verifyMutation = useVerifyEmail();
  const router = useRouter();

  const form = useForm({
    defaultValues: {
      email: "",
      otp: "",
    },
    validators: {
      onBlur: verifyEmailSchema,
      onSubmit: verifyEmailSchema,
    },
    onSubmit: async ({ value }) => {
      setServerError(null);
      try {
        const user = await verifyMutation.mutateAsync(value);
        const dashboardRoute = getDashboardRoute(user.role);
        if (!dashboardRoute) {
          toast.error("Your account does not have a supported dashboard.");
          router.replace("/");
          return;
        }
        toast.success("Your email is verified.");
        router.replace(dashboardRoute);
      } catch (error) {
        setServerError(getErrorMessage(error));
      }
    },
  });

  return (
    <form
      className="space-y-5"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      {serverError && (
        <p
          className="border border-danger/30 bg-danger/5 px-3 py-2 text-sm leading-6 text-danger"
          role="alert"
        >
          {serverError}
        </p>
      )}

      <form.Field name="email">
        {(field) => {
          const error = getValidationMessage(field.state.meta.errors);
          return (
            <FormField error={error} id="email" label="Email address">
              <Input
                autoComplete="email"
                id="email"
                name={field.name}
                onBlur={field.handleBlur}
                onChange={(event) =>
                  field.handleChange(event.currentTarget.value)
                }
                required
                type="email"
                aria-describedby={error ? "email-error" : undefined}
                aria-invalid={Boolean(error)}
                value={field.state.value}
              />
            </FormField>
          );
        }}
      </form.Field>

      <form.Field name="otp">
        {(field) => {
          const error = getValidationMessage(field.state.meta.errors);
          return (
            <FormField
              error={error}
              hint="The 6-digit code expires after 5 minutes."
              id="otp"
              label="Email verification code"
            >
              <Input
                autoComplete="one-time-code"
                id="otp"
                inputMode="numeric"
                maxLength={6}
                name={field.name}
                onBlur={field.handleBlur}
                onChange={(event) =>
                  field.handleChange(
                    event.currentTarget.value.replace(/\D/g, "").slice(0, 6),
                  )
                }
                required
                type="text"
                aria-describedby={error ? "otp-error" : "otp-hint"}
                aria-invalid={Boolean(error)}
                value={field.state.value}
              />
            </FormField>
          );
        }}
      </form.Field>

      <p className="text-sm leading-6 text-foreground-secondary">
        A resend endpoint is not available, so this page does not offer a resend
        action.
      </p>

      <form.Subscribe selector={(state) => state.isSubmitting}>
        {(isSubmitting) => (
          <Button
            className="w-full"
            disabled={isSubmitting || verifyMutation.isPending}
            type="submit"
          >
            {isSubmitting || verifyMutation.isPending
              ? "Verifying…"
              : "Verify email"}
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
}
