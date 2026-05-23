import { ORDER_STATUSES } from "@/lib/constants";
import type { OrderRow, OrderStatus } from "@/lib/types";

export function summarizeOrders(orders: OrderRow[]) {
  const totals = new Map<string, number>();

  for (const order of orders) {
    for (const item of order.items) {
      totals.set(item.name, (totals.get(item.name) ?? 0) + item.quantity);
    }
  }

  return Array.from(totals.entries())
    .map(([name, quantity]) => ({ name, quantity }))
    .sort((left, right) => right.quantity - left.quantity || left.name.localeCompare(right.name));
}

export function getNextStatus(currentStatus: OrderStatus) {
  const currentIndex = ORDER_STATUSES.indexOf(currentStatus);

  if (currentIndex < 0 || currentIndex === ORDER_STATUSES.length - 1) {
    return null;
  }

  return ORDER_STATUSES[currentIndex + 1];
}
