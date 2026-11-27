import Link from "next/link";
import { AuthLayout } from "@/features/auth/components/auth-layout";
import { RegisterForm } from "@/features/auth/components/register-form";

export default function RegisterPage() {
  return (
    <AuthLayout
      description="Create an account to connect with local public services."
      title="Create your account"
    >
      <RegisterForm />
      <p className="mt-6 text-center text-sm text-foreground-secondary">
        Already have an account?{" "}
        <Link
          className="font-semibold text-primary underline-offset-4 hover:underline"
          href="/login"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
