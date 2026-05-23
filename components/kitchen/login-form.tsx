"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { maybeCreateBrowserSupabaseClient } from "@/lib/supabase/client";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setErrorMessage(null);

    const supabase = maybeCreateBrowserSupabaseClient();

    if (!supabase) {
      setErrorMessage(
        "Supabase ist noch nicht konfiguriert. Bitte die Umgebungsvariablen setzen."
      );
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      setErrorMessage(error.message);
      setLoading(false);
      return;
    }

    router.push("/kitchen");
    router.refresh();
  };

  return (
    <form
      className="rounded-[1.75rem] border border-brand-clay/10 bg-white/85 p-6 shadow-soft"
      onSubmit={handleSubmit}
    >
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold text-slate-900">Anmeldung</h2>
        <p className="text-sm leading-6 text-slate-600">
          Nur authentifizierte Benutzer koennen Bestellungen sehen oder ihren
          Status aendern.
        </p>
      </div>

      <div className="mt-6 space-y-4">
        <label className="block space-y-2 text-sm font-medium text-slate-700">
          <span>E-Mail</span>
          <input
            className="w-full rounded-2xl border border-brand-clay/15 bg-white px-4 py-3 outline-none transition focus:border-brand-clay focus:ring-2 focus:ring-brand-clay/20"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="kueche@example.com"
            required
            type="email"
            value={email}
          />
        </label>

        <label className="block space-y-2 text-sm font-medium text-slate-700">
          <span>Passwort</span>
          <input
            className="w-full rounded-2xl border border-brand-clay/15 bg-white px-4 py-3 outline-none transition focus:border-brand-clay focus:ring-2 focus:ring-brand-clay/20"
            onChange={(event) => setPassword(event.target.value)}
            required
            type="password"
            value={password}
          />
        </label>
      </div>

      {errorMessage ? (
        <p className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {errorMessage}
        </p>
      ) : null}

      <button
        className="mt-6 w-full rounded-full bg-brand-clay px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-clay/90 disabled:cursor-not-allowed disabled:bg-slate-300"
        disabled={loading}
        type="submit"
      >
        {loading ? "Anmeldung laeuft..." : "Zur Kuechenansicht"}
      </button>
    </form>
  );
}
