import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main id="main" className="grid min-h-dvh place-items-center bg-hero px-6 text-center">
      <div className="space-y-4">
        <p className="font-display text-7xl italic text-berry-400">404</p>
        <h1 className="text-3xl font-medium">This page isn&apos;t here.</h1>
        <p className="text-muted-foreground">It may have moved, or it might be on our roadmap.</p>
        <Button asChild><Link href="/">Back to home</Link></Button>
      </div>
    </main>
  );
}
