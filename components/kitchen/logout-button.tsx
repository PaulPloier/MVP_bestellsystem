"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { maybeCreateBrowserSupabaseClient } from "@/lib/supabase/client";

export function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);

    const supabase = maybeCreateBrowserSupabaseClient();

    if (!supabase) {
      setLoading(false);
      return;
    }

    await supabase.auth.signOut();
    router.push("/kitchen/login");
    router.refresh();
  };

  return (
    <button
      className="rounded-full border border-brand-clay/15 bg-white/85 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-brand-clay hover:text-brand-clay"
      disabled={loading}
      onClick={handleLogout}
      type="button"
    >
      {loading ? "Abmelden..." : "Abmelden"}
    </button>
  );
}
