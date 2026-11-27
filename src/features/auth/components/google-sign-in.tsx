"use client";

import {
  type CredentialResponse,
  GoogleLogin,
  GoogleOAuthProvider,
} from "@react-oauth/google";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ApiError } from "@/lib/api/errors";
import { getDashboardRoute } from "@/lib/auth/roles";
import { useGoogleLogin } from "../hooks/use-auth";

const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

function getErrorMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : "Google sign-in could not be completed. Please try again.";
}

export function GoogleSignIn() {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const googleLogin = useGoogleLogin();
  const router = useRouter();

  if (!googleClientId) {
    return (
      <output className="block text-sm leading-6 text-foreground-secondary">
        Google sign-in is not configured for this environment.
      </output>
    );
  }

  function handleSuccess(response: CredentialResponse) {
    if (!response.credential) {
      setErrorMessage("Google did not provide an ID token. Please try again.");
      return;
    }

    setErrorMessage(null);
    googleLogin.mutate(response.credential, {
      onSuccess: (user) => {
        const dashboardRoute = getDashboardRoute(user.role);
        if (!dashboardRoute) {
          toast.error("Your account does not have a supported dashboard.");
          router.replace("/");
          return;
        }
        toast.success("You are signed in.");
        router.replace(dashboardRoute);
      },
      onError: (error) => {
        const message = getErrorMessage(error);
        setErrorMessage(message);
        toast.error(message);
      },
    });
  }

  return (
    <GoogleOAuthProvider
      clientId={googleClientId}
      onScriptLoadError={() =>
        setErrorMessage("Google sign-in could not load. Please try again.")
      }
    >
      <div
        aria-busy={googleLogin.isPending}
        className={`flex justify-center ${googleLogin.isPending ? "pointer-events-none opacity-60" : ""}`}
      >
        <GoogleLogin
          onError={() => {
            const message = "Google sign-in was not completed.";
            setErrorMessage(message);
            toast.error(message);
          }}
          onSuccess={handleSuccess}
          shape="rectangular"
          size="large"
          text="continue_with"
          theme="outline"
          width={240}
        />
      </div>
      {errorMessage && (
        <p className="mt-3 text-center text-sm text-danger" role="alert">
          {errorMessage}
        </p>
      )}
    </GoogleOAuthProvider>
  );
}
