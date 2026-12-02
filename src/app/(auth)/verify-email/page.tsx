"use client";

import { useForm } from "@tanstack/react-form";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { roleRedirectPath } from "@/components/auth/auth-guard";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useVerifyEmailMutation } from "@/hooks/use-auth";
import { getSafeReturnTo } from "@/utils/safe-return-to";
import { verifyEmailSchema } from "@/validations/auth";

export default function VerifyEmailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mutation = useVerifyEmailMutation();
  const [serverError, setServerError] = useState("");
  const form = useForm({
    defaultValues: {
      email: searchParams.get("email") ?? "",
      otp: "",
    },
    onSubmit: async ({ value }) => {
      setServerError("");
      const parsed = verifyEmailSchema.safeParse(value);
      if (!parsed.success) {
        setServerError(
          parsed.error.issues[0]?.message ?? "Check the form values.",
        );
        return;
      }
      try {
        const result = await mutation.mutateAsync(parsed.data);
        toast.success("Email verified.");
        const returnTo = getSafeReturnTo(searchParams.get("returnTo"));
        if (result.session.user) {
          router.replace(
            returnTo && result.session.user.role === "CITIZEN"
              ? returnTo
              : roleRedirectPath(result.session.user.role),
          );
        } else {
          router.replace(
            returnTo
              ? `/login?returnTo=${encodeURIComponent(returnTo)}`
              : "/login",
          );
        }
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Verification failed.";
        setServerError(message);
        toast.error(message);
      }
    },
  });

  return (
    <div>
      <p className="text-sm font-semibold text-primary">
        Two-step registration
      </p>
      <h1 className="mt-2 font-heading text-2xl font-semibold">Verify email</h1>
      <form
        className="mt-6 space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          void form.handleSubmit();
        }}
      >
        {serverError ? (
          <p
            className="rounded-md border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive"
            role="alert"
          >
            {serverError}
          </p>
        ) : null}
        <form.Field name="email">
          {(field) => (
            <FormField label="Email" htmlFor="verify-email">
              <Input
                id="verify-email"
                type="email"
                autoComplete="email"
                value={field.state.value}
                onChange={(event) => field.handleChange(event.target.value)}
              />
            </FormField>
          )}
        </form.Field>
        <form.Field name="otp">
          {(field) => (
            <FormField label="Six-digit OTP" htmlFor="verify-otp">
              <Input
                id="verify-otp"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={field.state.value}
                onChange={(event) => field.handleChange(event.target.value)}
              />
            </FormField>
          )}
        </form.Field>
        <Button className="w-full" type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Verifying..." : "Verify email"}
        </Button>
      </form>
    </div>
  );
}
