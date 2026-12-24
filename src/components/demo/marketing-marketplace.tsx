import { useState } from "react";
import { format, parseISO } from "date-fns";
import {
  BadgeCheck,
  Check,
  ChevronRight,
  Clock3,
  CreditCard,
  LockKeyhole,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  WalletCards,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import {
  elapsedDays,
  orderStages,
  stageForDays,
  useDemoOrders,
  type DemoOrder,
} from "@/lib/demo-orders";


type BillingMode = "one-time" | "monthly";

type MarketplaceOffer = {
  name: string;
  price: number;
  billing: BillingMode;
  description: string;
  outcome: string;
  proof: string;
  timeline: string;
  policyChecked?: boolean;
};

const marketplaceGroups: Array<{
  title: string;
  eyebrow: string;
  description: string;
  offers: MarketplaceOffer[];
}> = [
  {
    title: "Quick Boosts",
    eyebrow: "One-time",
    description: "Fast, controlled pushes for a live campaign or a high-value weekend.",
    offers: [
      {
        name: "+$500 Ad Boost",
        price: 500,
        billing: "one-time",
        description: "7-day proportional spend increase, active within 15 minutes.",
        outcome: "More qualified reach this week",
        proof: "Most popular",
        timeline: "Active in 15 minutes · auto-ends after 7 days",
      },
      {
        name: "+$1,000 Ad Boost",
        price: 1000,
        billing: "one-time",
        description: "A larger 7-day push with roughly 2× the impact of the standard boost.",
        outcome: "Roughly 2× boost impact",
        proof: "High-volume pick",
        timeline: "Active in 15 minutes · auto-ends after 7 days",
      },
      {
        name: "Event Weekend Push",
        price: 750,
        billing: "one-time",
        description: "Open house or injectable event night with boosted ads, RSVP page and reminder texts.",
        outcome: "Fill event RSVPs quickly",
        proof: "18 avg. RSVPs",
        timeline: "Friday evening launch · Sunday auto-off",
        policyChecked: true,
      },
      {
        name: "Event & Season Campaigns",
        price: 1200,
        billing: "one-time",
        description: "Holiday glow-up, Mother’s Day, summer-ready or New Year New You campaign with 3 ad variations and a seasonal landing page.",
        outcome: "A complete 14-day seasonal push",
        proof: "4.8× avg. ROAS",
        timeline: "Setup in 3 business days · 14 days live",
        policyChecked: true,
      },
    ],
  },
  {
    title: "Add Channels",
    eyebrow: "Monthly · cancel anytime",
    description: "Month-to-month channel management with no minimum term.",
    offers: [
      {
        name: "Meta Advertising",
        price: 400,
        billing: "monthly",
        description: "Service-level creative with Health & Wellness restrictions handled.",
        outcome: "Add predictable social demand",
        proof: "Top add-on",
        timeline: "Setup in 5 business days · then managed monthly",
        policyChecked: true,
      },
      {
        name: "TikTok Ads",
        price: 400,
        billing: "monthly",
        description: "Compliant treatment-explainer creative without injectables pricing or weight-loss claims.",
        outcome: "Reach treatment-curious prospects",
        proof: "Fastest-growing",
        timeline: "Setup in 7 business days · then managed monthly",
        policyChecked: true,
      },
      {
        name: "Bing/Microsoft Ads",
        price: 250,
        billing: "monthly",
        description: "The quiet pressure valve for GLP-1 and weight-loss offers.",
        outcome: "Capture overlooked search demand",
        proof: "Lower-CPC channel",
        timeline: "Setup in 4 business days · then managed monthly",
      },
      {
        name: "YouTube/OTT",
        price: 500,
        billing: "monthly",
        description: "Procedure-awareness video campaigns built for local reach.",
        outcome: "Build procedure awareness",
        proof: "Premium reach",
        timeline: "Setup in 7 business days · then managed monthly",
        policyChecked: true,
      },
      {
        name: "Website + Instagram AI Consult",
        price: 249,
        billing: "monthly",
        description: "Coming soon: guarded consult concierge across your website and Instagram DMs, capped at 500 conversations per month.",
        outcome: "Extend text-back to two more channels",
        proof: "Coming soon",
        timeline: "Available after website and Meta messaging approval",
        policyChecked: true,
      },
      {
        name: "After-Hours Call Answering",
        price: 250,
        billing: "monthly",
        description: "Live answering with consultation booking when your front desk is closed.",
        outcome: "Stop losing evening callers",
        proof: "Live agents",
        timeline: "Setup in 3 business days · then always on",
      },
      {
        name: "Social Media Management",
        price: 400,
        billing: "monthly",
        description: "Provider, results and education content planned and managed for you.",
        outcome: "Maintain a credible weekly presence",
        proof: "12 posts / month",
        timeline: "Calendar in 5 business days · then managed monthly",
        policyChecked: true,
      },
    ],
  },
  {
    title: "Mini Services",
    eyebrow: "One-time",
    description: "Focused deliverables for launches, offers and conversion gaps.",
    offers: [
      {
        name: "Service Menu Landing Page",
        price: 350,
        billing: "one-time",
        description: "A/B-ready page for CoolSculpting, lip filler, laser hair removal or another priority service.",
        outcome: "Send ad traffic to one clear offer",
        proof: "5-day turnaround",
        timeline: "First draft in 3 days · live within 5 days",
        policyChecked: true,
      },
      {
        name: "48-Hour Rush Page",
        price: 600,
        billing: "one-time",
        description: "A rapid page for a new injector, new device or media mention.",
        outcome: "Go live while attention is hot",
        proof: "48h or refunded",
        timeline: "Live within 48 hours or refunded",
        policyChecked: true,
      },
      {
        name: "Medical SEO Blog Post",
        price: 250,
        billing: "one-time",
        description: "Keyword-researched, 800–1,200 words and compliance-reviewed.",
        outcome: "Build useful local search coverage",
        proof: "SEO researched",
        timeline: "Draft in 5 business days",
        policyChecked: true,
      },
      {
        name: "Compliant Ad Creative Pack",
        price: 750,
        billing: "one-time",
        description: "5–7 image ads plus 2 video ads, preflighted before delivery.",
        outcome: "Refresh fatigued campaigns",
        proof: "9 assets included",
        timeline: "Delivered in 7 business days",
        policyChecked: true,
      },
      {
        name: "AI Video Ad Pack",
        price: 600,
        billing: "one-time",
        description: "Three short-form ads ready for paid and organic social.",
        outcome: "Test three new video hooks",
        proof: "3 concepts",
        timeline: "Delivered in 6 business days",
        policyChecked: true,
      },
      {
        name: "Injectable Event Night Kit",
        price: 900,
        billing: "one-time",
        description: "Invite creative, RSVP page, SMS blast and day-of checklist.",
        outcome: "Launch an organized event night",
        proof: "Complete kit",
        timeline: "Ready in 7 business days",
        policyChecked: true,
      },
      {
        name: "Membership Launch Kit",
        price: 1200,
        billing: "one-time",
        description: "Pricing, perks, landing page and renewal automations for a new membership.",
        outcome: "Turn one-time patients into members",
        proof: "Revenue builder",
        timeline: "Launch-ready in 10 business days",
        policyChecked: true,
      },
      {
        name: "GBP Compliance Audit",
        price: 450,
        billing: "one-time",
        description: "Name and category review, duplicate-practitioner map, post scan, response templates and change log.",
        outcome: "Reduce local listing risk",
        proof: "Action log included",
        timeline: "Audit delivered in 5 business days",
        policyChecked: true,
      },
    ],
  },
];

const stages = [...orderStages];

function money(value: number) {
  return `$${value.toLocaleString(undefined, {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

function priceLabel(offer: MarketplaceOffer) {
  return `${money(offer.price)}${offer.billing === "monthly" ? "/mo" : ""}`;
}

function StageTrack({ current }: { current: number }) {
  return (
    <div className="grid grid-cols-4 gap-1">
      {stages.map((stage, index) => (
        <div key={stage} className="min-w-0">
          <div className="flex items-center">
            <div
              className={cn(
                "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                index < current
                  ? "bg-emerald-clinical/15 text-emerald-clinical"
                  : index === current
                    ? "bg-primary text-primary-foreground"
                    : "bg-surface-high text-muted-foreground"
              )}
            >
              {index <= current ? <Check className="h-3.5 w-3.5" /> : index + 1}
            </div>
            {index < stages.length - 1 && <div className="h-px w-full bg-border" />}
          </div>
          <div
            className={cn(
              "mt-2 text-[11px] font-semibold",
              index === current ? "text-primary" : index < current ? "text-emerald-clinical" : "text-muted-foreground"
            )}
          >
            {stage}
          </div>
        </div>
      ))}
    </div>
  );
}

function OrderRow({ order, dayOffset }: { order: DemoOrder; dayOffset: number }) {
  const days = elapsedDays(order, dayOffset);
  const current = stageForDays(days);
  return (
    <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-bold">{order.name}</h3>
          <p className="mt-0.5 text-[12px] text-muted-foreground">
            Ordered {format(parseISO(order.placedAt), "MMM d")} · day {days} · {order.timeline}
          </p>
        </div>
        <div className="text-right">
          <div className="font-display text-lg font-bold tabular-nums">
            {money(order.total)}{order.billing === "monthly" ? "/mo" : ""}
          </div>
          <div className="text-[11px] font-bold uppercase tracking-wide text-laser">{stages[current]}</div>
        </div>
      </div>
      <div className="mt-4">
        <StageTrack current={current} />
      </div>
    </div>
  );
}

export function MarketingMarketplace() {
  const [selected, setSelected] = useState<MarketplaceOffer | null>(null);
  const [ordered, setOrdered] = useState(false);
  const [payment, setPayment] = useState<"apple-pay" | "saved-card">("apple-pay");
  const { orders, dayOffset, addOrder, advanceDays, resetOrders } = useDemoOrders();
  const discountRate = 0.05;
  const discount = selected ? selected.price * discountRate : 0;
  const total = selected ? selected.price - discount : 0;

  const close = (open: boolean) => {
    if (!open) {
      setSelected(null);
      setOrdered(false);
      setPayment("apple-pay");
    }
  };


  return (
    <>
      <div className="rounded-2xl bg-primary p-6 text-primary-foreground shadow-glow-primary">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wide opacity-80">
              <Sparkles className="h-4 w-4" /> Marketing Marketplace
            </div>
            <h2 className="mt-1 font-display text-2xl font-bold">Add growth without a sales call.</h2>
            <p className="mt-2 max-w-2xl text-[13px] leading-5 opacity-85">
              Choose a boost, channel or finished deliverable. Your Command membership saves 5% at checkout.
            </p>
          </div>
          <div className="rounded-xl bg-primary-foreground/10 px-4 py-3 text-right">
            <div className="text-[11px] font-bold uppercase tracking-wide opacity-75">Member rate</div>
            <div className="font-display text-xl font-bold">5% off</div>
          </div>
        </div>
      </div>

      {orders.length > 0 && (
        <section className="mt-6">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wide text-laser">Fulfillment</div>
              <h2 className="font-display text-xl font-bold">Your orders</h2>
              <p className="mt-1 text-[13px] text-muted-foreground">
                Every order moves Received → Setup → Live → Optimizing. Fast-forward to see how it progresses.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="rounded-xl" onClick={() => advanceDays(1)}>
                +1 day
              </Button>
              <Button variant="outline" size="sm" className="rounded-xl" onClick={() => advanceDays(3)}>
                +3 days
              </Button>
              <Button variant="ghost" size="sm" className="rounded-xl" onClick={resetOrders}>
                Clear
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {orders.map((order) => (
              <OrderRow key={order.id} order={order} dayOffset={dayOffset} />
            ))}
          </div>
        </section>
      )}



      {marketplaceGroups.map((group) => (
        <section key={group.title} className="mt-6">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wide text-laser">{group.eyebrow}</div>
              <h2 className="font-display text-xl font-bold">{group.title}</h2>
              <p className="mt-1 text-[13px] text-muted-foreground">{group.description}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {group.offers.map((offer) => (
              <button
                key={offer.name}
                type="button"
                onClick={() => setSelected(offer)}
                className="group flex min-h-64 flex-col rounded-2xl border border-border/60 bg-card p-5 text-left shadow-clinical transition hover:border-laser/50 hover:shadow-clinical-float"
              >
                <div className="flex w-full items-start justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-laser-soft px-2.5 py-1 text-[11px] font-bold text-secondary-foreground">
                    <Star className="h-3 w-3 fill-current" /> {offer.proof}
                  </span>
                  <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold">{offer.name}</h3>
                <p className="mt-1 text-[13px] leading-5 text-muted-foreground">
                  {offer.description}{" "}
                  {offer.policyChecked && (
                    <span className="font-semibold text-emerald-clinical">Policy-checked.</span>
                  )}
                </p>
                <div className="mt-auto pt-5">
                  <div className="flex items-center gap-1.5 text-[12px] font-semibold text-primary">
                    <TrendingUp className="h-3.5 w-3.5" /> {offer.outcome}
                  </div>
                  <div className="mt-3 flex items-end justify-between gap-3 border-t border-border/60 pt-3">
                    <div>
                      <div className="font-display text-2xl font-bold tabular-nums">{priceLabel(offer)}</div>
                      <div className="text-[11px] text-muted-foreground">before member savings</div>
                    </div>
                    <span className="text-[12px] font-bold text-primary">Select</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      ))}

      <Sheet open={Boolean(selected)} onOpenChange={close}>
        <SheetContent
          side="bottom"
          className="max-h-[92vh] overflow-y-auto rounded-t-2xl border-border bg-card px-5 pb-8 pt-6 sm:left-1/2 sm:max-w-2xl sm:-translate-x-1/2"
        >
          {selected && !ordered && (
            <>
              <SheetHeader className="pr-8 text-left">
                <div className="text-[11px] font-bold uppercase tracking-wide text-laser">Confirm order</div>
                <SheetTitle className="font-display text-2xl">{selected.name}</SheetTitle>
                <SheetDescription>{selected.timeline}</SheetDescription>
              </SheetHeader>

              <div className="mt-5 rounded-xl bg-surface-low p-4">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-muted-foreground">{selected.billing === "monthly" ? "Monthly service" : "One-time service"}</span>
                  <span className="font-semibold tabular-nums">{money(selected.price)}</span>
                </div>
                <div className="mt-2 flex items-center justify-between text-[13px] text-emerald-clinical">
                  <span>Command member savings (5%)</span>
                  <span className="font-semibold tabular-nums">−{money(discount)}</span>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                  <span className="font-semibold">Due today</span>
                  <span className="font-display text-2xl font-bold tabular-nums">
                    {money(total)}{selected.billing === "monthly" ? "/mo" : ""}
                  </span>
                </div>
              </div>

              <div className="mt-5">
                <div className="mb-2 text-[12px] font-bold uppercase tracking-wide text-muted-foreground">Payment</div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setPayment("apple-pay")}
                    className={cn(
                      "flex items-center justify-between rounded-xl border p-4 text-left",
                      payment === "apple-pay" ? "border-primary bg-primary-fixed" : "border-border bg-card"
                    )}
                  >
                    <span className="flex items-center gap-2 text-[13px] font-semibold"><WalletCards className="h-4 w-4" /> Apple Pay</span>
                    {payment === "apple-pay" && <Check className="h-4 w-4 text-primary" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayment("saved-card")}
                    className={cn(
                      "flex items-center justify-between rounded-xl border p-4 text-left",
                      payment === "saved-card" ? "border-primary bg-primary-fixed" : "border-border bg-card"
                    )}
                  >
                    <span className="flex items-center gap-2 text-[13px] font-semibold"><CreditCard className="h-4 w-4" /> Visa •••• 4242</span>
                    {payment === "saved-card" && <Check className="h-4 w-4 text-primary" />}
                  </button>
                </div>
              </div>

              <Button
                className="mt-5 h-12 w-full rounded-xl text-[14px]"
                onClick={() => {
                  addOrder({
                    name: selected.name,
                    price: selected.price,
                    total,
                    billing: selected.billing,
                    timeline: selected.timeline,
                  });
                  setOrdered(true);
                  toast.success(`${selected.name} received — demo order only`);
                }}
              >
                <LockKeyhole className="h-4 w-4" /> Confirm demo order · {money(total)}
              </Button>
              <p className="mt-2 text-center text-[11px] text-muted-foreground">
                Demo checkout only. No payment is processed and no service is ordered.
              </p>
            </>
          )}

          {selected && ordered && (
            <div className="py-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-clinical/10 text-emerald-clinical">
                <Check className="h-6 w-6" />
              </div>
              <SheetHeader className="mt-4 text-left">
                <SheetTitle className="font-display text-2xl">Order received</SheetTitle>
                <SheetDescription>{selected.name} is queued. {selected.timeline}.</SheetDescription>
              </SheetHeader>
              <div className="mt-6">
                <StageTrack current={0} />
              </div>
              <div className="mt-6 flex items-start gap-3 rounded-xl bg-laser-soft p-4 text-[13px] text-secondary-foreground">
                <Clock3 className="mt-0.5 h-4 w-4 shrink-0" />
                <div><span className="font-semibold">Next:</span> Your growth team confirms the brief and assets, then moves this order into Setup.</div>
              </div>
              <Button className="mt-5 w-full rounded-xl" onClick={() => close(false)}>Done</Button>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}

const plans = [
  {
    name: "Command",
    price: 497,
    discount: "5% marketplace savings",
    features: ["Executive reporting", "Attribution & utilization", "Review request automation", "Core integrations"],
    current: true,
  },
  {
    name: "Command + Response",
    price: 1297,
    discount: "10% marketplace savings",
    features: ["Everything in Command", "AI text-back concierge", "Front-desk draft approval", "PHI-safe review replies"],
  },
  {
    name: "Full Marketing Stack",
    price: 1497,
    discount: "Managed growth included",
    features: ["Everything in Response", "Multi-channel management", "Monthly creative production", "Quarterly growth plan"],
  },
];

export function PlanComparison() {
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={cn(
              "relative flex flex-col rounded-2xl border p-5",
              plan.current ? "border-primary bg-primary text-primary-foreground shadow-glow-primary" : "border-border/60 bg-card shadow-clinical"
            )}
          >
            {plan.current && (
              <span className="absolute right-4 top-4 rounded-full bg-primary-foreground/15 px-2.5 py-1 text-[11px] font-bold">Your plan</span>
            )}
            <h2 className="pr-20 font-display text-lg font-bold">{plan.name}</h2>
            <div className="mt-3"><span className="font-display text-3xl font-bold tabular-nums">${plan.price.toLocaleString()}</span><span className={cn("text-[12px]", plan.current ? "opacity-75" : "text-muted-foreground")}> / next month</span></div>
            <div className={cn("mt-1 text-[12px] font-semibold", plan.current ? "opacity-85" : "text-primary")}>{plan.discount}</div>
            <ul className="mt-5 flex flex-col gap-2">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2 text-[13px]"><Check className={cn("mt-0.5 h-3.5 w-3.5 shrink-0", plan.current ? "text-laser-soft" : "text-emerald-clinical")} /> {feature}</li>
              ))}
            </ul>
            <Button
              variant={plan.current ? "secondary" : "default"}
              disabled={plan.current}
              className="mt-5 w-full rounded-xl"
              onClick={() => toast.success(`${plan.name} will start next month — demo only`)}
            >
              {plan.current ? "Current plan" : `Upgrade for $${plan.price.toLocaleString()} next month`}
            </Button>
            <p className={cn("mt-2 text-center text-[11px]", plan.current ? "opacity-70" : "text-muted-foreground")}>Month-to-month · no minimum term</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
          <div className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-laser" /><h2 className="font-display text-lg font-semibold">Feature unlock preview</h2></div>
          <p className="mt-1 text-[13px] text-muted-foreground">Command + Response drafts guarded SMS replies for front-desk approval and hands medical questions to your clinical team.</p>
          <div className="mt-4 rounded-xl bg-surface-low p-4">
            <div className="flex items-center gap-2 text-[12px] font-semibold"><Star className="h-3.5 w-3.5 fill-current text-laser" /> Fictional 5-star review</div>
            <p className="mt-2 text-[13px] leading-5">“The team made my first visit comfortable and explained every step. I felt refreshed before my flight.”</p>
          </div>
          <div className="mt-3 rounded-xl border border-laser/30 bg-laser-soft p-4 text-secondary-foreground">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wide"><ShieldCheck className="h-3.5 w-3.5" /> PHI-safe AI reply</div>
            <p className="mt-2 text-[13px] leading-5">“Thank you for sharing your experience. We’re glad our team helped you feel informed and comfortable. We appreciate your trust and look forward to welcoming you again.”</p>
          </div>
        </div>
        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-clinical">
          <div className="flex items-center gap-2"><BadgeCheck className="h-4 w-4 text-emerald-clinical" /><h2 className="font-display text-lg font-semibold">Usage this cycle</h2></div>
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {[["Locations", "1 of 2"], ["Tracked leads", "604"], ["Call minutes", "1,840"], ["Integrations", "9"], ["Team seats", "6 of 10"], ["Data retention", "36 months"]].map(([label, value]) => (
              <div key={label} className="rounded-xl bg-surface-low p-4"><div className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">{label}</div><div className="mt-1 font-display text-xl font-bold tabular-nums">{value}</div></div>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-2 text-[12px] text-muted-foreground"><MessageSquareText className="h-4 w-4 text-laser" /> Upgrade previews use fictional sample content until connected.</div>
        </div>
      </div>
    </div>
  );
}