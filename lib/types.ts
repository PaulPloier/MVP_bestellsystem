import { ORDER_STATUSES } from "@/lib/constants";

export type MenuItemRow = {
  id: number;
  name: string;
  description: string | null;
  available_today: boolean;
  category: string | null;
};

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type OrderItemSnapshot = {
  menu_item_id: number;
  name: string;
  quantity: number;
};

export type OrderRow = {
  id: number;
  created_at: string;
  customer_name: string;
  pickup_time: string;
  status: OrderStatus;
  comment: string | null;
  items: OrderItemSnapshot[];
};
