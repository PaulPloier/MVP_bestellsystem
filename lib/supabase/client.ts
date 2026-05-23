"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseEnv } from "@/lib/supabase/env";

export function createBrowserSupabaseClient() {
  const { url, anonKey } = getSupabaseEnv();
  return createBrowserClient(url, anonKey);
}

export function maybeCreateBrowserSupabaseClient() {
  try {
    return createBrowserSupabaseClient();
  } catch {
    return null;
  }
}
