import { LoginForm } from "@/components/kitchen/login-form";

export default function KitchenLoginPage() {
  return (
    <main className="page-shell">
      <div className="mx-auto flex min-h-[80vh] max-w-5xl items-center justify-center">
        <section className="panel grid w-full gap-8 rounded-[2rem] border p-6 sm:p-8 md:grid-cols-[1.1fr_0.9fr] md:p-10">
          <div className="space-y-5">
            <span className="eyebrow">Kueche</span>
            <div className="space-y-4">
              <h1 className="display-title text-4xl font-semibold text-slate-900 sm:text-5xl">
                Dashboard fuer das Mittagsservice.
              </h1>
              <p className="max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
                Melde dich mit deinem Supabase-Auth-Benutzer an, um alle
                heutigen Bestellungen live zu sehen und Statuswechsel direkt in
                der Kueche zu pflegen.
              </p>
            </div>
            <div className="rounded-[1.5rem] bg-white/75 p-5 text-sm text-slate-600">
              <p className="font-semibold text-slate-900">Enthalten im MVP</p>
              <ul className="mt-3 space-y-2">
                <li>Echtzeit-Ansicht ohne Reload</li>
                <li>Sortierung nach Abholzeit</li>
                <li>Gruppierte Mengen je Gericht</li>
              </ul>
            </div>
          </div>

          <LoginForm />
        </section>
      </div>
    </main>
  );
}
