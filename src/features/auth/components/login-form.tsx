"use client";

import { useForm } from "@tanstack/react-form";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api/errors";
import { getDashboardRoute } from "@/lib/auth/roles";
import { useLogin } from "../hooks/use-auth";
import { loginSchema } from "../schemas/login-schema";
import { getValidationMessage } from "../utils/validation-message";
import { GoogleSignIn } from "./google-sign-in";
import { PasswordInput } from "./password-input";

function getErrorMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : "Sign in could not be completed. Please try again.";
}

export function LoginForm() {
  const [serverError, setServerError] = useState<string | null>(null);
  const loginMutation = useLogin();
  const router = useRouter();

  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
    validators: {
      onBlur: loginSchema,
      onSubmit: loginSchema,
    },
    onSubmit: async ({ value }) => {
      setServerError(null);
      try {
        const user = await loginMutation.mutateAsync(value);
        const dashboardRoute = getDashboardRoute(user.role);
        if (!dashboardRoute) {
          toast.error("Your account does not have a supported dashboard.");
          router.replace("/");
          return;
        }
        toast.success("You are signed in.");
        router.replace(dashboardRoute);
      } catch (error) {
        setServerError(getErrorMessage(error));
      }
    },
  });

  return (
    <div className="space-y-6">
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
                  autoComplete="username"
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
              <FormField error={error} id="password" label="Password">
                <PasswordInput
                  autoComplete="current-password"
                  id="password"
                  maxLength={128}
                  name={field.name}
                  onBlur={field.handleBlur}
                  onChange={(event) =>
                    field.handleChange(event.currentTarget.value)
                  }
                  required
                  aria-describedby={error ? "password-error" : undefined}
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
              disabled={isSubmitting || loginMutation.isPending}
              type="submit"
            >
              {isSubmitting || loginMutation.isPending
                ? "Signing in…"
                : "Sign in"}
            </Button>
          )}
        </form.Subscribe>
      </form>

      <div className="space-y-4">
        <div className="flex items-center gap-3" aria-hidden="true">
          <span className="h-px flex-1 bg-border" />
          <span className="text-xs font-medium uppercase tracking-wide text-foreground-secondary">
            or
          </span>
          <span className="h-px flex-1 bg-border" />
        </div>
        <GoogleSignIn />
      </div>

      <p className="text-center text-sm text-foreground-secondary">
        New to NagarLink?{" "}
        <Link
          className="font-semibold text-primary underline-offset-4 hover:underline"
          href="/register"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
