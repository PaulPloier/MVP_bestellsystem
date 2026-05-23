import { unstable_noStore as noStore } from "next/cache";
import { OrderForm } from "@/components/order/order-form";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { MenuItemRow } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function OrderPage() {
  noStore();

  let menuItems: MenuItemRow[] = [];
  let errorMessage: string | null = null;

  try {
    const supabase = createServerSupabaseClient();
    const { data, error } = await supabase
      .from("menu_items")
      .select("id, name, description, available_today, category")
      .eq("available_today", true)
      .order("category", { ascending: true })
      .order("name", { ascending: true });

    if (error) {
      throw error;
    }

    menuItems = (data ?? []) as MenuItemRow[];
  } catch (error) {
    errorMessage =
      error instanceof Error
        ? error.message
        : "Das Menue konnte gerade nicht geladen werden.";
  }

  return (
    <main className="page-shell">
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        <section className="panel overflow-hidden rounded-[2rem] border px-5 py-6 sm:px-8 sm:py-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl space-y-4">
              <span className="eyebrow">Heute Mittag</span>
              <div className="space-y-3">
                <h1 className="display-title text-4xl font-semibold sm:text-5xl">
                  Frisch kochen, entspannt vorbestellen.
                </h1>
                <p className="max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
                  Waehle dein Mittagsmenue, gib deinen Namen und die
                  gewuenschte Abholzeit an und wir legen die Bestellung direkt
                  fuer die Kueche an.
                </p>
              </div>
            </div>
            <div className="rounded-3xl bg-white/70 px-4 py-3 text-sm text-slate-600">
              <p className="font-semibold text-slate-900">Abholung heute</p>
              <p>12:00, 12:30 oder 13:00</p>
            </div>
          </div>
        </section>

        {errorMessage ? (
          <section className="panel rounded-[1.75rem] border px-5 py-10 text-center sm:px-8">
            <h2 className="text-xl font-semibold text-slate-900">
              Menue aktuell nicht verfuegbar
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              {errorMessage}
            </p>
          </section>
        ) : (
          <OrderForm menuItems={menuItems} />
        )}
      </div>
    </main>
  );
}
