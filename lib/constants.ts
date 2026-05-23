export const PICKUP_TIMES = ["12:00", "12:30", "13:00"] as const;

export const ORDER_STATUSES = [
  "new",
  "preparing",
  "ready",
  "picked_up"
] as const;

export const STATUS_LABELS = {
  new: "Neu",
  preparing: "In Arbeit",
  ready: "Bereit",
  picked_up: "Abgeholt"
} as const;
