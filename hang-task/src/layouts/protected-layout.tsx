"use client";

import { useSessionValue } from "@/hooks/use-session-value";
import { signOut } from "next-auth/react";
import { PropsWithChildren, useEffect } from "react";

export default function ProtectedLayout({ children }: PropsWithChildren) {
  const { accessToken, status } = useSessionValue();

  useEffect(() => {
    if (
      (!accessToken && status === "authenticated") ||
      status === "unauthenticated"
    ) {
      signOut({ redirectTo: "/login" });
    }
  }, [accessToken, status]);

  return <>{children}</>;
}
