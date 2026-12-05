"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/api";

/** Devuelve la sesión y manda a /login si no hay una. */
export function useRequireAuth() {
  const session = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session.ready && !session.authenticated) router.replace("/login");
  }, [session.ready, session.authenticated, router]);

  return session;
}
