"use client";

import { useForm } from "@tanstack/react-form";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useResetPasswordMutation } from "@/hooks/use-auth";
import { resetPasswordSchema } from "@/validations/auth";

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mutation = useResetPasswordMutation();
  const [serverError, setServerError] = useState("");
  const form = useForm({
    defaultValues: {
      email: searchParams.get("email") ?? "",
      otp: "",
      newPassword: "",
    },
    onSubmit: async ({ value }) => {
      setServerError("");
      const parsed = resetPasswordSchema.safeParse(value);
      if (!parsed.success) {
        setServerError(
          parsed.error.issues[0]?.message ?? "Check the form values.",
        );
        return;
      }
      try {
        await mutation.mutateAsync(parsed.data);
        toast.success("Password reset successfully.");
        router.replace("/login");
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Password reset failed.";
        setServerError(message);
        toast.error(message);
      }
    },
  });

  return (
    <div>
      <p className="text-sm font-semibold text-primary">Account recovery</p>
      <h1 className="mt-2 font-heading text-2xl font-semibold">
        Reset password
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
        {(
          [
            ["email", "Email", "email", "email"],
            ["otp", "Six-digit OTP", "text", "one-time-code"],
            ["newPassword", "New password", "password", "new-password"],
          ] as const
        ).map(([name, label, type, autoComplete]) => (
          <form.Field key={name} name={name}>
            {(field) => (
              <FormField label={label} htmlFor={`reset-${name}`}>
                <Input
                  id={`reset-${name}`}
                  type={type}
                  autoComplete={autoComplete}
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                />
              </FormField>
            )}
          </form.Field>
        ))}
        <Button className="w-full" type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Resetting..." : "Reset password"}
        </Button>
      </form>
    </div>
  );
}
