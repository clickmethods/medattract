import { createFileRoute } from "@tanstack/react-router";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  CalendarCheck,
  Check,
  CirclePause,
  Globe,
  Instagram,
  MessageSquare,
  Moon,
  Phone,
  Send,
  ShieldCheck,
  Stethoscope,
  UserRoundCheck,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { Button } from "@/components/ui/button";
import { useVertical } from "@/lib/demo-settings";
import type { InboxThread, VerticalProfile } from "@/lib/verticals";
import { getConsultRecord, messageText, useConsultRecord } from "@/lib/consult-history";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/demo/inbox")({
  head: () => ({
    meta: [
      { title: "AI Text-Back Consult Inbox — MedAttract Demo" },
      { name: "description", content: "Draft, approve and hand off guarded SMS consult replies for your clinic." },
      { property: "og:title", content: "AI Text-Back Consult Inbox — MedAttract Demo" },
      { property: "og:description", content: "See a consult concierge qualify inquiries and prepare compliant booking replies for front-desk approval." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: InboxPage,
});

const channelIcon = (channel: string) => {
  if (channel.includes("Instagram")) return Instagram;
  if (channel.includes("Chat")) return MessageSquare;
  if (channel.includes("Web")) return Globe;
  if (channel.includes("Call")) return Phone;
  return CalendarCheck;
};

function InboxPage() {
  const vertical = useVertical();
  const inboxThreads = vertical.inbox.threads;
  const conciergeMetrics = vertical.inbox.metrics;
  const [selectedId, setSelectedId] = useState(inboxThreads[0]?.id ?? "t1");
  const selected = inboxThreads.find((thread) => thread.id === selectedId) ?? inboxThreads[0];
  if (!selected) return null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-laser-soft px-3 py-1 text-[11px] font-bold uppercase text-secondary-foreground">
            <ShieldCheck className="h-3.5 w-3.5" /> Command + Response · Draft mode
          </div>
          <h1 className="font-display text-2xl font-bold md:text-3xl">AI Text-Back Concierge</h1>
          <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
            It drafts booking-focused SMS replies. Your front desk edits or approves every message; medical questions go straight to a clinical handoff.
          </p>
        </div>
        <span className="rounded-full bg-surface-high px-3.5 py-1.5 text-[11px] font-bold uppercase text-muted-foreground">SMS phase one · Human approval required</span>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {conciergeMetrics.map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-border/60 bg-card p-4 shadow-clinical">
            <div className="text-[10px] font-bold uppercase text-muted-foreground">{label}</div>
            <div className="mt-1 font-display text-xl font-bold tabular-nums">{value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-2 lg:col-span-5">
          {inboxThreads.map((thread) => {
            const Icon = channelIcon(thread.channel);
            const active = thread.id === selectedId;
            const stored = typeof window === "undefined" ? null : getConsultRecord(thread.id);
            return (
              <Button
                key={thread.id}
                variant="outline"
                onClick={() => setSelectedId(thread.id)}
                className={cn(
                  "h-auto w-full whitespace-normal rounded-2xl p-4 text-left",
                  active ? "border-laser/40 bg-card shadow-clinical-float" : "border-border/60 bg-card/70 shadow-clinical",
                )}
              >
                <span className="flex w-full flex-col items-stretch">
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-display text-[14px] font-semibold">{thread.name}</span>
                    <span className="text-[12px] font-normal text-muted-foreground">{thread.time}</span>
                  </span>
                  <span className="mt-1 flex items-center gap-1.5 text-[12px] font-normal text-muted-foreground"><Icon className="h-3.5 w-3.5" /> {thread.channel} · {thread.tag}</span>
                  <span className="mt-2 line-clamp-2 text-[13px] font-normal leading-5 text-muted-foreground">{thread.preview}</span>
                  <span className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-surface-high px-2 py-0.5 text-[10px] font-bold uppercase text-muted-foreground"><Zap className="h-3 w-3" /> {thread.intent}</span>
                    {thread.afterHours && <span className="inline-flex items-center gap-1 rounded-full bg-surface-high px-2 py-0.5 text-[10px] font-bold uppercase text-muted-foreground"><Moon className="h-3 w-3" /> After hours</span>}
                    {stored?.state === "handoff" && <span className="rounded-full bg-coral-alert/10 px-2 py-0.5 text-[10px] font-bold uppercase text-coral-alert">Clinical handoff</span>}
                    {stored?.state === "approved" && <span className="rounded-full bg-emerald-clinical/10 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-clinical">Approved</span>}
                  </span>
                </span>
              </Button>
            );
          })}
        </div>

        <div className="lg:col-span-7">
          <ConsultWorkspace key={selected.id} selected={selected} vertical={vertical} />
        </div>
      </div>
    </div>
  );
}

function ConsultWorkspace({ selected, vertical }: { selected: InboxThread; vertical: VerticalProfile }) {
  const { record, updateRecord } = useConsultRecord(selected.id);
  const [draft, setDraft] = useState(record.draft);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const transport = useMemo(
    () => new DefaultChatTransport({
      api: "/api/consult-agent",
      prepareSendMessagesRequest: ({ messages }) => ({
        body: { messages, threadId: selected.id, channel: "Inbound SMS text-back", vertical: vertical.id },
      }),
    }),
    [selected.id, vertical.id],
  );
  const { messages, setMessages, regenerate, status, stop, error, clearError } = useChat({
    id: selected.id,
    messages: record.messages,
    transport,
    onFinish: ({ messages: completed }) => {
      const last = completed.at(-1);
      if (!last || last.role !== "assistant") return;
      const text = messageText(last).trim();
      const handoff = text.startsWith("HANDOFF REQUIRED");
      setDraft(text);
      updateRecord({ messages: completed, draft: text, state: handoff ? "handoff" : "needs_approval" });
      textareaRef.current?.focus();
      if (handoff) toast.error("Critical handoff: clinical team notified in this demo");
    },
  });

  useEffect(() => {
    textareaRef.current?.focus();
  }, [selected.id, status]);

  const createDraft = async () => {
    clearError();
    await regenerate();
  };

  const approve = () => {
    if (!draft.trim()) {
      toast.error("Create or write a draft first.");
      return;
    }
    if (draft.startsWith("HANDOFF REQUIRED")) {
      toast.error("Clinical handoffs cannot be sent by the concierge.");
      return;
    }
    const sent: UIMessage = { id: `${selected.id}-${Date.now()}`, role: "assistant", parts: [{ type: "text", text: draft.trim() }] };
    const next = [...messages.filter((message) => message.role !== "assistant"), sent];
    setMessages(next);
    updateRecord({ messages: next, draft: draft.trim(), approvedText: draft.trim(), state: "approved" });
    toast.success("Draft approved and sent — demo only");
  };

  const handoff = () => {
    const handoffText = "A member of our clinical team will follow up shortly.";
    setDraft(handoffText);
    updateRecord({ draft: handoffText, state: "handoff" });
    toast.error("Concierge paused; clinical team notified — demo only");
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-border/60 bg-card shadow-clinical">
      <div className="flex items-center justify-between gap-3 border-b border-border/60 p-5">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary font-display text-sm font-bold text-primary-foreground shadow-glow-primary">M</span>
          <div><h2 className="font-display text-lg font-semibold">{selected.name}</h2><p className="text-[12px] text-muted-foreground">Inbound SMS · {selected.tag} · {selected.time}</p></div>
        </div>
        <span className={cn("rounded-full px-3 py-1 text-[10px] font-bold uppercase", record.state === "handoff" ? "bg-coral-alert/10 text-coral-alert" : record.state === "approved" ? "bg-emerald-clinical/10 text-emerald-clinical" : "bg-laser-soft text-secondary-foreground")}>{record.state.replace("_", " ")}</span>
      </div>

      {record.state === "handoff" && (
        <div className="flex items-start gap-3 border-b border-coral-alert/20 bg-coral-alert/10 px-5 py-3 text-[12px] text-coral-alert">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /><div><strong>AI paused. Clinical handoff active.</strong><br />A critical notification was created; the concierge cannot send medical guidance.</div>
        </div>
      )}

      <Conversation className="h-[310px]">
        <ConversationContent className="gap-4 p-5">
          {messages.map((message) => (
            <Message key={message.id} from={message.role}>
              <MessageContent className={message.role === "user" ? "bg-primary text-primary-foreground" : "max-w-full"}>
                {message.parts.map((part, index) => part.type === "text" ? <MessageResponse key={`${message.id}-${index}`}>{part.text}</MessageResponse> : null)}
              </MessageContent>
            </Message>
          ))}
          {status === "submitted" && <div className="flex items-center gap-2 text-[12px] text-muted-foreground"><Stethoscope className="h-4 w-4 text-laser" /><Shimmer>Checking menu, policy and handoff rules…</Shimmer></div>}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>

      <div className="border-t border-border/60 p-5">
        {error && (
          <div role="alert" className="mb-3 flex items-start gap-2 rounded-xl bg-coral-alert/10 p-3 text-[12px] text-coral-alert"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /><span>{error.message}</span></div>
        )}
        <PromptInput onSubmit={() => approve()} className="bg-surface-low">
          <PromptInputTextarea ref={textareaRef} value={draft} onChange={(event) => { setDraft(event.target.value); updateRecord({ draft: event.target.value }); }} placeholder="Create a guarded AI draft or write a manual reply…" disabled={status === "submitted" || status === "streaming"} />
          <PromptInputFooter>
            <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-muted-foreground"><ShieldCheck className="h-3.5 w-3.5 text-laser" /> PHI guard + policy preflight</span>
            <PromptInputSubmit status={status} onStop={() => void stop()} disabled={!draft.trim() && status === "ready"} />
          </PromptInputFooter>
        </PromptInput>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button onClick={() => void createDraft()} disabled={status === "submitted" || status === "streaming"} className="flex-1"><Stethoscope /> Create AI draft</Button>
          <Button onClick={approve} variant="outline" disabled={!draft.trim() || record.state === "handoff"} className="flex-1"><Check /> Approve & send</Button>
          <Button onClick={handoff} variant="outline" className="flex-1 text-coral-alert"><UserRoundCheck /> Handoff to human</Button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border/60 pt-3">
          <span className="text-[11px] font-semibold text-muted-foreground">Front-desk tools:</span>
          <Button size="sm" variant="ghost" onClick={() => { updateRecord({ booked: true }); toast.success(`Consult booked for ${selected.name} — demo only`); }}><CalendarCheck /> {record.booked ? "Booked" : "Book consult"}</Button>
          <Button size="sm" variant="ghost" onClick={() => { updateRecord({ depositSent: true }); toast.success(`${vertical.inbox.concierge.depositAmount} deposit link sent — demo only`); }}><Send /> {record.depositSent ? "Deposit sent" : "Send deposit"}</Button>
          <Button size="sm" variant="ghost" onClick={() => toast.success("Financing link sent — demo only")}><Send /> Financing link</Button>
          {record.state === "handoff" && <Button size="sm" variant="ghost" onClick={() => updateRecord({ state: "ready" })}><CirclePause /> Resume draft mode</Button>}
        </div>
      </div>
    </div>
  );
}