"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PICKUP_TIMES } from "@/lib/constants";
import { maybeCreateBrowserSupabaseClient } from "@/lib/supabase/client";
import type { MenuItemRow, OrderItemSnapshot } from "@/lib/types";

type OrderFormProps = {
  menuItems: MenuItemRow[];
};

type QuantitiesState = Record<number, number>;

function groupMenuByCategory(menuItems: MenuItemRow[]) {
  return menuItems.reduce<Record<string, MenuItemRow[]>>((groups, item) => {
    const category = item.category?.trim() || "Heute";
    if (!groups[category]) {
      groups[category] = [];
    }
    groups[category].push(item);
    return groups;
  }, {});
}

export function OrderForm({ menuItems }: OrderFormProps) {
  const router = useRouter();
  const [customerName, setCustomerName] = useState("");
  const [pickupTime, setPickupTime] = useState<(typeof PICKUP_TIMES)[number]>("12:00");
  const [comment, setComment] = useState("");
  const [quantities, setQuantities] = useState<QuantitiesState>({});
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const groupedItems = groupMenuByCategory(menuItems);
  const selectedCount = menuItems.reduce(
    (sum, item) => sum + (quantities[item.id] ?? 0),
    0
  );

  const updateQuantity = (itemId: number, nextQuantity: number) => {
    setQuantities((current) => ({
      ...current,
      [itemId]: Math.max(0, nextQuantity)
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const items: OrderItemSnapshot[] = menuItems
      .map((item) => ({
        menu_item_id: item.id,
        name: item.name,
        quantity: quantities[item.id] ?? 0
      }))
      .filter((item) => item.quantity > 0);

    if (!customerName.trim()) {
      setErrorMessage("Bitte gib einen Namen an.");
      return;
    }

    if (items.length === 0) {
      setErrorMessage("Bitte waehle mindestens ein Gericht aus.");
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);

    const supabase = maybeCreateBrowserSupabaseClient();

    if (!supabase) {
      setErrorMessage(
        "Supabase ist noch nicht konfiguriert. Bitte die Umgebungsvariablen setzen."
      );
      setSubmitting(false);
      return;
    }

    const { data, error } = await supabase.rpc("create_public_order", {
      p_comment: comment,
      p_customer_name: customerName.trim(),
      p_items: items,
      p_pickup_time: pickupTime
    });

    if (error || typeof data !== "number") {
      setErrorMessage(
        error?.message || "Die Bestellung konnte nicht gespeichert werden."
      );
      setSubmitting(false);
      return;
    }

    router.push(`/order/success/${data}`);
  };

  if (menuItems.length === 0) {
    return (
      <section className="panel rounded-[1.75rem] border px-5 py-10 text-center sm:px-8">
        <h2 className="text-xl font-semibold text-slate-900">
          Heute sind noch keine Menues freigeschaltet.
        </h2>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Sobald die Kueche Gerichte fuer heute aktiviert, kannst du hier direkt
          bestellen.
        </p>
      </section>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <form className="space-y-6" id="order-form" onSubmit={handleSubmit}>
        {Object.entries(groupedItems).map(([category, items]) => (
          <section
            className="panel rounded-[1.75rem] border px-5 py-6 sm:px-7"
            key={category}
          >
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-clay">
                  Kategorie
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900">
                  {category}
                </h2>
              </div>
            </div>

            <div className="space-y-4">
              {items.map((item) => {
                const quantity = quantities[item.id] ?? 0;

                return (
                  <article
                    className="rounded-[1.5rem] border border-brand-clay/10 bg-white/80 p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                    key={item.id}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-semibold text-slate-900">
                          {item.name}
                        </h3>
                        {item.description ? (
                          <p className="mt-2 text-sm leading-6 text-slate-600">
                            {item.description}
                          </p>
                        ) : null}
                      </div>

                      <div className="flex items-center gap-2 rounded-full bg-brand-cream px-2 py-1">
                        <button
                          aria-label={`${item.name} verringern`}
                          className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-lg font-semibold text-brand-clay shadow-sm transition hover:bg-brand-clay hover:text-white"
                          onClick={() => updateQuantity(item.id, quantity - 1)}
                          type="button"
                        >
                          -
                        </button>
                        <span className="w-8 text-center text-sm font-semibold text-slate-900">
                          {quantity}
                        </span>
                        <button
                          aria-label={`${item.name} erhoehen`}
                          className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-clay text-lg font-semibold text-white shadow-sm transition hover:bg-brand-clay/90"
                          onClick={() => updateQuantity(item.id, quantity + 1)}
                          type="button"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}

        <section className="panel rounded-[1.75rem] border px-5 py-6 sm:px-7">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-2 text-sm font-medium text-slate-700">
              <span>Name</span>
              <input
                className="w-full rounded-2xl border border-brand-clay/15 bg-white/90 px-4 py-3 text-slate-900 outline-none transition focus:border-brand-clay focus:ring-2 focus:ring-brand-clay/20"
                onChange={(event) => setCustomerName(event.target.value)}
                placeholder="Vor- und Nachname"
                required
                type="text"
                value={customerName}
              />
            </label>

            <label className="space-y-2 text-sm font-medium text-slate-700">
              <span>Abholzeit</span>
              <select
                className="w-full rounded-2xl border border-brand-clay/15 bg-white/90 px-4 py-3 text-slate-900 outline-none transition focus:border-brand-clay focus:ring-2 focus:ring-brand-clay/20"
                onChange={(event) =>
                  setPickupTime(event.target.value as (typeof PICKUP_TIMES)[number])
                }
                value={pickupTime}
              >
                {PICKUP_TIMES.map((time) => (
                  <option key={time} value={time}>
                    {time}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="mt-4 block space-y-2 text-sm font-medium text-slate-700">
            <span>Kommentar (optional)</span>
            <textarea
              className="min-h-28 w-full rounded-2xl border border-brand-clay/15 bg-white/90 px-4 py-3 text-slate-900 outline-none transition focus:border-brand-clay focus:ring-2 focus:ring-brand-clay/20"
              onChange={(event) => setComment(event.target.value)}
              placeholder="Zum Beispiel: ohne Sauce oder ich komme ein paar Minuten spaeter."
              value={comment}
            />
          </label>

          {errorMessage ? (
            <p className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {errorMessage}
            </p>
          ) : null}
        </section>
      </form>

      <aside className="lg:sticky lg:top-4 lg:self-start">
        <section className="panel rounded-[1.75rem] border px-5 py-6 sm:px-7">
          <span className="eyebrow">Bestelluebersicht</span>
          <h2 className="mt-4 text-2xl font-semibold text-slate-900">
            {selectedCount === 0
              ? "Noch nichts im Warenkorb"
              : `${selectedCount} Portionen ausgewaehlt`}
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Deine Auswahl wird mit Status <strong>new</strong> direkt in
            Supabase angelegt und erscheint sofort im Kuechen-Dashboard.
          </p>

          <div className="mt-6 space-y-3">
            {menuItems
              .filter((item) => (quantities[item.id] ?? 0) > 0)
              .map((item) => (
                <div
                  className="flex items-center justify-between rounded-2xl bg-white/80 px-4 py-3 text-sm"
                  key={item.id}
                >
                  <span className="font-medium text-slate-800">{item.name}</span>
                  <span className="rounded-full bg-brand-cream px-3 py-1 font-semibold text-brand-clay">
                    {quantities[item.id]}x
                  </span>
                </div>
              ))}
          </div>

          <button
            className="mt-8 w-full rounded-full bg-brand-clay px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-clay/90 disabled:cursor-not-allowed disabled:bg-slate-300"
            disabled={submitting}
            form="order-form"
            type="submit"
          >
            {submitting ? "Bestellung wird gespeichert..." : "Jetzt bestellen"}
          </button>
        </section>
      </aside>
    </div>
  );
}
