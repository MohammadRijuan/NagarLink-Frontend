"use client";

import { useForm } from "@tanstack/react-form";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api/errors";
import { useRegister } from "../hooks/use-auth";
import { registerSchema } from "../schemas/register-schema";
import { getValidationMessage } from "../utils/validation-message";
import { PasswordInput } from "./password-input";

function getErrorMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : "Your account could not be created. Please try again.";
}

export function RegisterForm() {
  const [serverError, setServerError] = useState<string | null>(null);
  const registerMutation = useRegister();
  const router = useRouter();

  const form = useForm({
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
    validators: {
      onBlur: registerSchema,
      onSubmit: registerSchema,
    },
    onSubmit: async ({ value }) => {
      setServerError(null);
      try {
        await registerMutation.mutateAsync(value);
        toast.success("A verification code has been sent to your email.");
        router.push("/verify-email");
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

      <form.Field name="name">
        {(field) => {
          const error = getValidationMessage(field.state.meta.errors);
          return (
            <FormField error={error} id="name" label="Full name">
              <Input
                autoComplete="name"
                id="name"
                maxLength={100}
                name={field.name}
                onBlur={field.handleBlur}
                onChange={(event) =>
                  field.handleChange(event.currentTarget.value)
                }
                required
                aria-describedby={error ? "name-error" : undefined}
                aria-invalid={Boolean(error)}
                value={field.state.value}
              />
            </FormField>
          );
        }}
      </form.Field>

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

      <form.Field name="password">
        {(field) => {
          const error = getValidationMessage(field.state.meta.errors);
          return (
            <FormField
              error={error}
              hint="Use 8–128 characters."
              id="password"
              label="Password"
            >
              <PasswordInput
                autoComplete="new-password"
                id="password"
                maxLength={128}
                minLength={8}
                name={field.name}
                onBlur={field.handleBlur}
                onChange={(event) =>
                  field.handleChange(event.currentTarget.value)
                }
                required
                aria-describedby={error ? "password-error" : "password-hint"}
                aria-invalid={Boolean(error)}
                value={field.state.value}
              />
            </FormField>
          );
        }}
      </form.Field>

      <form.Subscribe selector={(state) => state.isSubmitting}>
        {(isSubmitting) => (
          <Button
            className="w-full"
            disabled={isSubmitting || registerMutation.isPending}
            type="submit"
          >
            {isSubmitting || registerMutation.isPending
              ? "Creating account…"
              : "Create account"}
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
}
