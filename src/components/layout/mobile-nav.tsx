"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import type { NavSection } from "@/lib/navigation";
import { Logo } from "@/components/brand/logo";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { SideNav } from "./side-nav";

export function MobileNav({ sections, homeHref }: { sections: NavSection[]; homeHref: string }) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className="grid size-10 place-items-center rounded-full hover:bg-accent lg:hidden" aria-label="Open menu">
        <Menu className="size-5" />
      </SheetTrigger>
      <SheetContent aria-describedby={undefined} className="overflow-y-auto p-5">
        <SheetTitle className="sr-only">Navigation</SheetTitle>
        <Logo href={homeHref} className="mb-8" />
        <SideNav sections={sections} onNavigate={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}
