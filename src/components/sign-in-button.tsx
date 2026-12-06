"use client";

import { signIn } from "next-auth/react";

interface SignInButtonProps {
  className?: string;
  children: React.ReactNode;
}

export function SignInButton({ className, children }: SignInButtonProps) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => signIn("google", { callbackUrl: "/vault" })}
    >
      {children}
    </button>
  );
}
