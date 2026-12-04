import * as React from "react";
import { cn } from "@/lib/utils";

export function Alert({
  className,
  tone = "info",
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { tone?: "info" | "error" | "success" }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-md border px-4 py-3 text-sm",
        tone === "info" && "border-lavender-200 bg-lavender-50 text-plum-800",
        tone === "error" && "border-destructive/30 bg-blush-50 text-destructive",
        tone === "success" && "border-success/30 bg-cream-50 text-success",
        className,
      )}
      {...props}
    />
  );
}
