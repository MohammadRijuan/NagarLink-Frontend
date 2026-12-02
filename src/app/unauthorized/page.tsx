import { ShieldAlert } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function UnauthorizedPage() {
  return (
    <main className="grid min-h-dvh place-items-center px-4 text-center">
      <div>
        <ShieldAlert className="mx-auto size-8 text-warning" />
        <h1 className="mt-3 font-heading text-3xl font-semibold">
          Unauthorized
        </h1>
        <p className="mt-2 text-muted-foreground">
          Your role or session does not grant access to this route.
        </p>
        <Button className="mt-5">
          <Link href="/">Return to NagarLink</Link>
        </Button>
      </div>
    </main>
  );
}
