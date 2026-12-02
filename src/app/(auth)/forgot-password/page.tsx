"use client";

import { useForm } from "@tanstack/react-form";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useForgotPasswordMutation } from "@/hooks/use-auth";
import { forgotPasswordSchema } from "@/validations/auth";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const mutation = useForgotPasswordMutation();
  const [serverError, setServerError] = useState("");
  const form = useForm({
    defaultValues: { email: "" },
    onSubmit: async ({ value }) => {
      setServerError("");
      const parsed = forgotPasswordSchema.safeParse(value);
      if (!parsed.success) {
        setServerError(
          parsed.error.issues[0]?.message ?? "Enter a valid email.",
        );
        return;
      }
      try {
        await mutation.mutateAsync(parsed.data);
        toast.success("Password reset OTP requested.");
        router.push(
          `/reset-password?email=${encodeURIComponent(parsed.data.email)}`,
        );
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Could not request a reset.";
        setServerError(message);
        toast.error(message);
      }
    },
  });

  return (
    <div>
      <p className="text-sm font-semibold text-primary">Account recovery</p>
      <h1 className="mt-2 font-heading text-2xl font-semibold">
        Forgot password
      </h1>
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
            <FormField label="Email" htmlFor="forgot-email">
              <Input
                id="forgot-email"
                type="email"
                autoComplete="email"
                value={field.state.value}
                onChange={(event) => field.handleChange(event.target.value)}
              />
            </FormField>
          )}
        </form.Field>
        <Button className="w-full" type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Sending..." : "Send reset OTP"}
        </Button>
      </form>
    </div>
  );
}
