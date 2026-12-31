"use client";

import { useRef, type ReactNode } from "react";
import { useAuthAnimations } from "@/hooks/use-auth-animations";

interface AuthShellProps {
  children: ReactNode;
}

export function AuthShell({ children }: AuthShellProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  useAuthAnimations(rootRef);

  return (
    <div
      ref={rootRef}
      className="grid min-h-screen bg-background text-text-main selection:bg-accent-orange/20 selection:text-accent-orange lg:grid-cols-12"
    >
      {children}
    </div>
  );
}
