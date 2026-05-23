"use client";

import { useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getTodayRange } from "@/lib/date";
import { STATUS_LABELS } from "@/lib/constants";
import { getNextStatus, summarizeOrders } from "@/lib/orders";
import { maybeCreateBrowserSupabaseClient } from "@/lib/supabase/client";
import type { OrderRow } from "@/lib/types";
import { LogoutButton } from "./logout-button";

type KitchenDashboardProps = {
  errorMessage: string | null;
  initialOrders: OrderRow[];
};

export function KitchenDashboard({
  errorMessage,
  initialOrders
}: KitchenDashboardProps) {
  const [supabase, setSupabase] = useState<SupabaseClient | null>(null);
  const [orders, setOrders] = useState<OrderRow[]>(initialOrders);
  const [loading, setLoading] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(errorMessage);
  const [updatingOrderId, setUpdatingOrderId] = useState<number | null>(null);

  const loadOrders = async () => {
    if (!supabase) {
      return;
    }

    setLoading(true);
    const { start, end } = getTodayRange();
    const { data, error } = await supabase
      .from("orders")
      .select("id, created_at, customer_name, pickup_time, status, comment, items")
      .gte("created_at", start)
      .lt("created_at", end)
      .order("pickup_time", { ascending: true })
      .order("created_at", { ascending: true });

    if (error) {
      setLiveError(error.message);
      setLoading(false);
      return;
    }

    setOrders((data ?? []) as OrderRow[]);
    setLiveError(null);
    setLoading(false);
  };

  useEffect(() => {
    setOrders(initialOrders);
  }, [initialOrders]);

  useEffect(() => {
    const client = maybeCreateBrowserSupabaseClient();

    if (!client) {
      setLiveError(
        "Supabase ist noch nicht konfiguriert. Bitte die Umgebungsvariablen setzen."
      );
      return;
    }

    setSupabase(client);
  }, []);

  useEffect(() => {
    if (!supabase) {
      return;
    }

    const channel = supabase
      .channel("kitchen-orders")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "orders"
        },
        async () => {
          await loadOrders();
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [supabase]);

  const summary = summarizeOrders(orders);
  const todayLabel = new Intl.DateTimeFormat("de-AT", {
    dateStyle: "full"
  }).format(new Date());

  const advanceStatus = async (order: OrderRow) => {
    if (!supabase) {
      setLiveError(
        "Supabase ist noch nicht konfiguriert. Bitte die Umgebungsvariablen setzen."
      );
      return;
    }

    const nextStatus = getNextStatus(order.status);

    if (!nextStatus) {
      return;
    }

    setUpdatingOrderId(order.id);

    const { error } = await supabase
      .from("orders")
      .update({ status: nextStatus })
      .eq("id", order.id);

    if (error) {
      setLiveError(error.message);
      setUpdatingOrderId(null);
      return;
    }

    setOrders((current) =>
      current.map((entry) =>
        entry.id === order.id ? { ...entry, status: nextStatus } : entry
      )
    );
    setUpdatingOrderId(null);
  };

  return (
    <main className="page-shell">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <section className="panel rounded-[2rem] border px-5 py-6 sm:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="space-y-4">
              <span className="eyebrow">Live Kueche</span>
              <div className="space-y-2">
                <h1 className="display-title text-4xl font-semibold text-slate-900 sm:text-5xl">
                  Heutige Bestellungen im Blick.
                </h1>
                <p className="text-sm leading-6 text-slate-600 sm:text-base">
                  Neue Bestellungen erscheinen automatisch. Statuswechsel werden
                  direkt in Supabase gespeichert.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-white/75 px-4 py-3 text-right text-sm text-slate-600">
                <p className="font-semibold text-slate-900">{todayLabel}</p>
                <p>{loading ? "Aktualisiere..." : `${orders.length} Bestellungen`}</p>
              </div>
              <LogoutButton />
            </div>
          </div>
        </section>

        {liveError ? (
          <div className="rounded-[1.5rem] bg-rose-50 px-5 py-4 text-sm text-rose-700">
            {liveError}
          </div>
        ) : null}

        <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <section className="panel rounded-[1.75rem] border px-5 py-6 sm:px-7">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-clay">
                  Mengen
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900">
                  Gruppierte Uebersicht
                </h2>
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
              {summary.length === 0 ? (
                <div className="rounded-[1.5rem] bg-white/75 px-4 py-5 text-sm text-slate-600">
                  Noch keine Bestellungen fuer heute vorhanden.
                </div>
              ) : (
                summary.map((item) => (
                  <div
                    className="rounded-[1.5rem] border border-brand-clay/10 bg-white/80 px-4 py-4"
                    key={item.name}
                  >
                    <p className="text-lg font-semibold text-slate-900">
                      {item.name}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      {item.quantity}x insgesamt
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="panel rounded-[1.75rem] border px-5 py-6 sm:px-7">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-clay">
                  Bestellungen
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900">
                  Nach Abholzeit sortiert
                </h2>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {orders.length === 0 ? (
                <div className="rounded-[1.5rem] bg-white/75 px-4 py-5 text-sm text-slate-600">
                  Im Moment gibt es noch keine Bestellungen fuer den heutigen
                  Tag.
                </div>
              ) : (
                orders.map((order) => {
                  const nextStatus = getNextStatus(order.status);

                  return (
                    <article
                      className="rounded-[1.5rem] border border-brand-clay/10 bg-white/85 p-4 shadow-sm"
                      key={order.id}
                    >
                      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-3">
                            <h3 className="text-xl font-semibold text-slate-900">
                              {order.customer_name}
                            </h3>
                            <span className="rounded-full bg-brand-cream px-3 py-1 text-sm font-semibold text-brand-clay">
                              {order.pickup_time}
                            </span>
                            <span className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                              #{order.id}
                            </span>
                          </div>

                          <div className="mt-4 flex flex-wrap gap-2">
                            {order.items.map((item) => (
                              <span
                                className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700"
                                key={`${order.id}-${item.menu_item_id}`}
                              >
                                {item.name}: {item.quantity}x
                              </span>
                            ))}
                          </div>

                          {order.comment ? (
                            <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900">
                              {order.comment}
                            </p>
                          ) : null}
                        </div>

                        <div className="min-w-[230px] rounded-[1.25rem] bg-brand-mist p-4">
                          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-clay">
                            Status
                          </p>
                          <p className="mt-2 text-lg font-semibold text-slate-900">
                            {STATUS_LABELS[order.status]}
                          </p>
                          <div className="mt-4 flex flex-wrap gap-2">
                            {Object.entries(STATUS_LABELS).map(([status, label]) => (
                              <span
                                className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${
                                  order.status === status
                                    ? "bg-brand-clay text-white"
                                    : "bg-white text-slate-500"
                                }`}
                                key={status}
                              >
                                {label}
                              </span>
                            ))}
                          </div>
                          <button
                            className="mt-4 w-full rounded-full bg-brand-clay px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-clay/90 disabled:cursor-not-allowed disabled:bg-slate-300"
                            disabled={!nextStatus || updatingOrderId === order.id}
                            onClick={() => advanceStatus(order)}
                            type="button"
                          >
                            {nextStatus
                              ? updatingOrderId === order.id
                                ? "Speichert..."
                                : `Weiter zu ${STATUS_LABELS[nextStatus]}`
                              : "Bereits abgeholt"}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
