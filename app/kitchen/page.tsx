import { unstable_noStore as noStore } from "next/cache";
import { redirect } from "next/navigation";
import { KitchenDashboard } from "@/components/kitchen/kitchen-dashboard";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getTodayRange } from "@/lib/date";
import type { OrderRow } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function KitchenPage() {
  noStore();

  let initialOrders: OrderRow[] = [];
  let errorMessage: string | null = null;
  let supabase: ReturnType<typeof createServerSupabaseClient> | null = null;

  try {
    supabase = createServerSupabaseClient();
  } catch (error) {
    errorMessage =
      error instanceof Error
        ? error.message
        : "Die Bestellungen konnten nicht geladen werden.";
  }

  if (!supabase) {
    return (
      <KitchenDashboard errorMessage={errorMessage} initialOrders={initialOrders} />
    );
  }

  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/kitchen/login");
  }

  try {
    const { start, end } = getTodayRange();
    const {
      data,
      error
    } = await supabase
      .from("orders")
      .select("id, created_at, customer_name, pickup_time, status, comment, items")
      .gte("created_at", start)
      .lt("created_at", end)
      .order("pickup_time", { ascending: true })
      .order("created_at", { ascending: true });

    if (error) {
      throw error;
    }

    initialOrders = (data ?? []) as OrderRow[];
  } catch (error) {
    errorMessage =
      error instanceof Error
        ? error.message
        : "Die Bestellungen konnten nicht geladen werden.";
  }

  return <KitchenDashboard errorMessage={errorMessage} initialOrders={initialOrders} />;
}
