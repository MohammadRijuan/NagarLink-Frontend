"use client";

import { useForm } from "@tanstack/react-form";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRegisterMutation } from "@/hooks/use-auth";
import { getSafeReturnTo } from "@/utils/safe-return-to";
import { registerSchema } from "@/validations/auth";

export default function RegisterPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mutation = useRegisterMutation();
  const [serverError, setServerError] = useState("");

  const form = useForm({
    defaultValues: { name: "", email: "", password: "", phone: "" },
    onSubmit: async ({ value }) => {
      setServerError("");
      const parsed = registerSchema.safeParse(value);
      if (!parsed.success) {
        setServerError(
          parsed.error.issues[0]?.message ?? "Check the form values.",
        );
        return;
      }
      const payload = {
        ...parsed.data,
        phone: parsed.data.phone || undefined,
      };
      try {
        await mutation.mutateAsync(payload);
        toast.success("Registration submitted. Verify your email.");
        const verificationParams = new URLSearchParams({
          email: payload.email,
        });
        const returnTo = getSafeReturnTo(searchParams.get("returnTo"));
        if (returnTo) verificationParams.set("returnTo", returnTo);
        router.push(`/verify-email?${verificationParams.toString()}`);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Registration failed.";
        setServerError(message);
        toast.error(message);
      }
    },
  });

  return (
    <div>
      <p className="text-sm font-semibold text-primary">Create an account</p>
      <h1 className="mt-2 font-heading text-2xl font-semibold">Register</h1>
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
            ["name", "Name", "text", "name"],
            ["email", "Email", "email", "email"],
            ["phone", "Phone (optional)", "tel", "tel"],
            ["password", "Password", "password", "new-password"],
          ] as const
        ).map(([name, label, type, autoComplete]) => (
          <form.Field key={name} name={name}>
            {(field) => (
              <FormField label={label} htmlFor={`register-${name}`}>
                <Input
                  id={`register-${name}`}
                  type={type}
                  autoComplete={autoComplete}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                />
              </FormField>
            )}
          </form.Field>
        ))}
        <Button className="w-full" type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Submitting..." : "Register"}
        </Button>
      </form>
      <p className="mt-5 text-center text-sm text-muted-foreground">
        Already registered?{" "}
        <Link
          className="font-medium text-primary"
          href={
            getSafeReturnTo(searchParams.get("returnTo"))
              ? `/login?returnTo=${encodeURIComponent(getSafeReturnTo(searchParams.get("returnTo")) ?? "")}`
              : "/login"
          }
        >
          Login
        </Link>
      </p>
    </div>
  );
}
