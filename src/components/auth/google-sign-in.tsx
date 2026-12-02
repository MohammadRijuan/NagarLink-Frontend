"use client";

import { GoogleLogin } from "@react-oauth/google";
import { toast } from "sonner";
import { useGoogleLoginMutation } from "@/hooks/use-auth";

export function GoogleSignIn({
  onSuccess,
}: {
  onSuccess?: (roleRedirect: string) => void;
}) {
  const mutation = useGoogleLoginMutation();

  if (!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) {
    return null;
  }

  return (
    <GoogleLogin
      onSuccess={(credentialResponse) => {
        if (!credentialResponse.credential) {
          toast.error("Google did not return an ID token.");
          return;
        }
        mutation.mutate(credentialResponse.credential, {
          onSuccess: ({ session }) => {
            toast.success("Signed in with Google.");
            if (session.user && onSuccess) {
              const roleRedirect = {
                CITIZEN: "/dashboard/citizen",
                STAFF: "/dashboard/staff",
                MANAGER: "/dashboard/manager",
                ADMIN: "/dashboard/admin",
              }[session.user.role];
              onSuccess(roleRedirect);
            } else if (onSuccess) {
              onSuccess("/dashboard");
            }
          },
          onError: (error) => {
            toast.error(
              error instanceof Error ? error.message : "Google login failed.",
            );
          },
        });
      }}
      onError={() => toast.error("Google login was cancelled or failed.")}
      useOneTap={false}
      text="continue_with"
    />
  );
}
