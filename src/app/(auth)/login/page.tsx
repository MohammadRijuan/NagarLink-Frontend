"use client";

import { useForm } from "@tanstack/react-form";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { roleRedirectPath } from "@/components/auth/auth-guard";
import { GoogleSignIn } from "@/components/auth/google-sign-in";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLoginMutation } from "@/hooks/use-auth";
import { getSafeReturnTo } from "@/utils/safe-return-to";
import { loginSchema } from "@/validations/auth";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mutation = useLoginMutation();
  const [serverError, setServerError] = useState("");

  const form = useForm({
    defaultValues: { email: "", password: "" },
    onSubmit: async ({ value }) => {
      setServerError("");
      const parsed = loginSchema.safeParse(value);
      if (!parsed.success) {
        setServerError(
          parsed.error.issues[0]?.message ?? "Check the form values.",
        );
        return;
      }

      try {
        const result = await mutation.mutateAsync(parsed.data);
        toast.success("Signed in successfully.");
        if (result.session.user) {
          router.replace(
            getSafeReturnTo(searchParams.get("returnTo")) ??
              roleRedirectPath(result.session.user.role),
          );
        } else {
          router.replace("/dashboard");
        }
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Login failed.";
        setServerError(message);
        toast.error(message);
      }
    },
  });

  return (
    <div>
      <p className="text-sm font-semibold text-primary">Welcome back</p>
      <h1 className="mt-2 font-heading text-2xl font-semibold">Login</h1>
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
        <form.Field
          name="email"
          validators={{
            onChange: ({ value }) =>
              loginSchema.shape.email.safeParse(value).success
                ? undefined
                : "Enter a valid email address.",
          }}
        >
          {(field) => (
            <FormField
              label="Email"
              htmlFor="login-email"
              error={field.state.meta.errors[0]?.toString()}
            >
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
              />
            </FormField>
          )}
        </form.Field>
        <form.Field
          name="password"
          validators={{
            onChange: ({ value }) =>
              value ? undefined : "Password is required.",
          }}
        >
          {(field) => (
            <FormField
              label="Password"
              htmlFor="login-password"
              error={field.state.meta.errors[0]?.toString()}
            >
              <Input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
              />
            </FormField>
          )}
        </form.Field>
        <div className="flex justify-end">
          <Link
            className="text-sm font-medium text-primary"
            href="/forgot-password"
          >
            Forgot password?
          </Link>
        </div>
        <Button className="w-full" type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Signing in..." : "Login"}
        </Button>
      </form>
      <div className="mt-5 flex justify-center">
        <GoogleSignIn
          onSuccess={(returnPath) =>
            router.replace(
              getSafeReturnTo(searchParams.get("returnTo"))
                ? (getSafeReturnTo(searchParams.get("returnTo")) ?? returnPath)
                : returnPath,
            )
          }
        />
      </div>
      <p className="mt-5 text-center text-sm text-muted-foreground">
        Need an account?{" "}
        <Link
          className="font-medium text-primary"
          href={
            getSafeReturnTo(searchParams.get("returnTo"))
              ? `/register?returnTo=${encodeURIComponent(getSafeReturnTo(searchParams.get("returnTo")) ?? "")}`
              : "/register"
          }
        >
          Register
        </Link>
      </p>
    </div>
  );
}
