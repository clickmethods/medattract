import type { UIMessage } from "ai";
import { useCallback, useState } from "react";
import { findInboxThread } from "@/lib/verticals";

export type ConciergeState = "ready" | "needs_approval" | "approved" | "handoff";

export type ConsultRecord = {
  messages: UIMessage[];
  draft: string;
  approvedText: string;
  state: ConciergeState;
  booked: boolean;
  depositSent: boolean;
  updatedAt: string;
};

type ConsultStore = Record<string, ConsultRecord>;

const STORAGE_KEY = "medattract-consult-history";

function startingRecord(threadId: string): ConsultRecord {
  const thread = findInboxThread(threadId);
  if (!thread) {
    return {
      messages: [],
      draft: "",
      approvedText: "",
      state: "ready",
      booked: false,
      depositSent: false,
      updatedAt: new Date(0).toISOString(),
    };
  }

  return {
    messages: [
      {
        id: `${thread.id}-lead`,
        role: "user",
        parts: [{ type: "text", text: thread.preview }],
      },
      {
        id: `${thread.id}-initial-draft`,
        role: "assistant",
        parts: [{ type: "text", text: thread.reply }],
      },
    ],
    draft: thread.reply,
    approvedText: "",
    state: "needs_approval",
    booked: thread.intent === "Booked",
    depositSent: Boolean(thread.deposit),
    updatedAt: new Date(0).toISOString(),
  };
}

function readStore(): ConsultStore {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}") as ConsultStore;
  } catch {
    return {};
  }
}

function persist(store: ConsultStore) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  }
}

export function getConsultRecord(threadId: string) {
  const stored = readStore()[threadId];
  if (!stored) return startingRecord(threadId);
  if (stored.messages.some((message) => message.role === "assistant")) return stored;
  const seeded = startingRecord(threadId);
  return { ...stored, messages: seeded.messages, draft: stored.draft || seeded.draft, state: "needs_approval" as const };
}

export function useConsultRecord(threadId: string) {
  const [record, setRecord] = useState<ConsultRecord>(() => getConsultRecord(threadId));

  const updateRecord = useCallback(
    (patch: Partial<ConsultRecord> | ((current: ConsultRecord) => ConsultRecord)) => {
      setRecord((current) => {
        const next = typeof patch === "function"
          ? patch(current)
          : { ...current, ...patch, updatedAt: new Date().toISOString() };
        const store = readStore();
        store[threadId] = next;
        persist(store);
        return next;
      });
    },
    [threadId],
  );

  return { record, updateRecord };
}

export function messageText(message: UIMessage) {
  return message.parts
    .filter((part): part is Extract<(typeof message.parts)[number], { type: "text" }> => part.type === "text")
    .map((part) => part.text)
    .join("");
}