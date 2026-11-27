import { AuthLayout } from "@/features/auth/components/auth-layout";
import { VerifyEmailForm } from "@/features/auth/components/verify-email-form";

export default function VerifyEmailPage() {
  return (
    <AuthLayout
      description="Enter the email address used to register and the 6-digit code sent to your inbox."
      title="Verify your email"
    >
      <VerifyEmailForm />
    </AuthLayout>
  );
}
