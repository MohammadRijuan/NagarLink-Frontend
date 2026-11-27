import { AuthLayout } from "@/features/auth/components/auth-layout";
import { LoginForm } from "@/features/auth/components/login-form";

export default function LoginPage() {
  return (
    <AuthLayout
      description="Sign in to continue to NagarLink."
      title="Welcome back"
    >
      <LoginForm />
    </AuthLayout>
  );
}
