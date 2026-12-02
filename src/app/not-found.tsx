import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-4 text-center">
      <div>
        <p className="text-sm font-semibold text-primary">404</p>
        <h1 className="mt-2 font-heading text-3xl font-semibold">
          Page not found
        </h1>
        <p className="mt-2 text-muted-foreground">
          The requested NagarLink route does not exist.
        </p>
        <Button className="mt-5">
          <Link href="/">Return to NagarLink</Link>
        </Button>
      </div>
    </main>
  );
}
