import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";

export function AuditShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Toaster position="top-right" />
      <header className="sticky top-0 z-40 border-b border-border/50 bg-background/90 backdrop-blur-xl print:hidden">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5" aria-label="MedAttract home">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary font-display text-sm font-bold text-primary-foreground shadow-glow-primary">
              M
            </span>
            <span className="font-display text-lg font-bold">MedAttract</span>
          </Link>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" asChild>
              <Link to="/">Home</Link>
            </Button>
            <Button variant="ghost" size="sm" className="hidden sm:inline-flex" asChild>
              <Link to="/demo">Live dashboard</Link>
            </Button>
          </div>
        </div>
      </header>
      <main>{children}</main>
      <footer className="border-t border-border py-8 text-xs text-muted-foreground print:hidden">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 sm:flex-row sm:justify-between lg:px-8">
          <p>© 2026 MedAttract. Built for cash-pay healthcare.</p>
          <p>Automated first-pass review of public pages. Not legal advice.</p>
        </div>
      </footer>
    </div>
  );
}
