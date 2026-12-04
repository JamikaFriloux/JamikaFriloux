import Link from "next/link";
import { brand } from "@/config/brand";
import { Logo } from "@/components/brand/logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-cream-50">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-xs text-sm text-muted-foreground">{brand.tagline}</p>
        </div>
        <nav aria-label="Product" className="space-y-2 text-sm">
          <p className="font-medium">Product</p>
          <a className="block text-muted-foreground hover:text-foreground" href="#platform">Platform</a>
          <a className="block text-muted-foreground hover:text-foreground" href="#creators">For creators</a>
          <a className="block text-muted-foreground hover:text-foreground" href="#brands">For brands</a>
        </nav>
        <nav aria-label="Account" className="space-y-2 text-sm">
          <p className="font-medium">Account</p>
          <Link className="block text-muted-foreground hover:text-foreground" href="/signup">Create an account</Link>
          <Link className="block text-muted-foreground hover:text-foreground" href="/login">Sign in</Link>
        </nav>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-6xl px-5 py-6 text-xs text-muted-foreground sm:px-8">
          © {new Date().getFullYear()} {brand.legalName}. Platform names are trademarks of their owners; listed integrations are planned and not yet live.
        </p>
      </div>
    </footer>
  );
}
