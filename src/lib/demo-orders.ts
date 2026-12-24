import { useCallback, useEffect, useState } from "react";

// ---------------------------------------------------------------------------
// Demo marketplace orders. Persisted to localStorage so the fulfillment
// tracker survives reloads. A simulated day offset lets the walkthrough
// fast-forward and watch an order move Received → Setup → Live → Optimizing.
// ---------------------------------------------------------------------------

export type DemoOrder = {
  id: string;
  name: string;
  price: number;
  total: number;
  billing: "one-time" | "monthly";
  timeline: string;
  placedAt: string; // ISO
};

export type OrderStore = { orders: DemoOrder[]; dayOffset: number };

const STORAGE_KEY = "medattract-demo-orders";
const empty: OrderStore = { orders: [], dayOffset: 0 };

export const orderStages = ["Received", "Setup", "Live", "Optimizing"] as const;
const stageStartDay = [0, 1, 3, 7];

export function stageForDays(days: number) {
  let index = 0;
  stageStartDay.forEach((start, i) => {
    if (days >= start) index = i;
  });
  return index;
}

export function elapsedDays(order: DemoOrder, dayOffset: number) {
  const real = (Date.now() - new Date(order.placedAt).getTime()) / 86_400_000;
  return Math.max(0, Math.floor(real) + dayOffset);
}

function read(): OrderStore {
  if (typeof window === "undefined") return empty;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as OrderStore;
    return { orders: parsed.orders ?? [], dayOffset: parsed.dayOffset ?? 0 };
  } catch {
    return empty;
  }
}

export function useDemoOrders() {
  const [store, setStore] = useState<OrderStore>(empty);

  useEffect(() => {
    setStore(read());
  }, []);

  const persist = useCallback((next: OrderStore) => {
    setStore(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* demo only */
    }
  }, []);

  const addOrder = useCallback(
    (order: Omit<DemoOrder, "id" | "placedAt">) => {
      const next = read();
      persist({
        ...next,
        orders: [
          { ...order, id: `${Date.now()}`, placedAt: new Date().toISOString() },
          ...next.orders,
        ].slice(0, 8),
      });
    },
    [persist]
  );

  const advanceDays = useCallback(
    (days: number) => {
      const next = read();
      persist({ ...next, dayOffset: Math.max(0, next.dayOffset + days) });
    },
    [persist]
  );

  const resetOrders = useCallback(() => persist(empty), [persist]);

  return { ...store, addOrder, advanceDays, resetOrders };
}
