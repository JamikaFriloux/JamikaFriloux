"use client";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="grid min-h-dvh place-items-center bg-hero px-6 text-center">
      <div className="space-y-4">
        <h1 className="text-3xl font-medium">Something went wrong.</h1>
        <p className="text-muted-foreground">Please try again. If it keeps happening, contact support.</p>
        <Button onClick={reset}>Try again</Button>
      </div>
    </main>
  );
}
