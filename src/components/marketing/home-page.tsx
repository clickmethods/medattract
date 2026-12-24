import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  Check,
  ChevronRight,
  CircleCheck,
  Menu,
  Quote,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { useState } from "react";
import clinicOwnerImage from "@/assets/medattract-clinic-owner.jpg";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const problems = [
  {
    number: "01",
    title: "Great on the sales call…",
    copy: "They promised the world. Showed you case studies. “Guaranteed” results. You signed a 12-month contract with a $5,000 setup fee.",
  },
  {
    number: "02",
    title: "…Gone after the contract",
    copy: "Month two: crickets. Templated reports showing impressions and reach. Half the leads are bots. Your ad account gets banned for health policies they never understood.",
  },
  {
    number: "03",
    title: "And you’re stuck",
    copy: "A 90-day cancellation notice. They own your ad account, website and patient data. You’re out $15K and starting from square one.",
  },
];

const differences = [
  {
    title: "You own everything",
    kicker: "No hostage clauses",
    items: [
      "Ad accounts registered in your business name",
      "Website hosting you control",
      "Your patient email list stays yours",
      "Dashboard access never expires",
    ],
  },
  {
    title: "Month-to-month",
    kicker: "Earned every 30 days",
    items: [
      "No long-term contracts",
      "No auto-renewal traps",
      "No 90-day cancellation notices",
      "No setup fees disguised as onboarding",
    ],
  },
  {
    title: "Real numbers",
    kicker: "Not vanity metrics",
    items: [
      "Cost per attended consult",
      "Show rate by campaign source",
      "Retention and rebook monitoring",
      "Chair-time ROI and lost revenue recovery",
    ],
  },
  {
    title: "Compliance-native",
    kicker: "Built for healthcare",
    items: [
      "Meta health-policy navigation",
      "FDA and FTC advertising review",
      "Google restricted-terms expertise",
      "Compliant GLP-1 program promotion",
    ],
  },
  {
    title: "Acquisition + retention",
    kicker: "Beyond visit one",
    items: [
      "New-patient campaigns",
      "No-show recovery automation",
      "3–6 month reactivation windows",
      "Rebook reminder sequences",
    ],
  },
];

const testimonials = [
  {
    role: "Med spa owner · Florida",
    quote:
      "After getting burned by two agencies, I was skeptical. But I owned the ad account from day one. Three months in, my cost per actual patient is $183. My last agency charged $87 per lead, but only 4 out of 30 showed up. Do the math.",
    metric: "$652 → $183",
    label: "Cost per attended consult",
  },
  {
    role: "DPC physician · Texas",
    quote:
      "I needed someone who understood healthcare compliance and could explain the numbers simply. Their weekly reports show which campaigns bring patients who actually show up and become members.",
    metric: "16:1",
    label: "12-month return on ad spend",
  },
  {
    role: "Chiropractor · Arizona",
    quote:
      "My ad account got banned twice by my last agency. MedAttract ran a compliance audit before touching anything, rewrote the copy, and we’ve run for six months without a single rejection.",
    metric: "0 bans",
    label: "Across six months",
  },
];

const pilotSteps = [
  {
    week: "Week 1",
    title: "Compliance audit",
    copy: "We review ad accounts, website, tracking and compliance risk. You keep the report whether you hire us or not.",
    items: ["Meta and Google policy risks", "Asset ownership", "Conversion tracking", "FDA/FTC risk review"],
  },
  {
    week: "Weeks 2–3",
    title: "Compliant campaign build",
    copy: "Your accounts, compliant creative, full-funnel tracking and permanent dashboard access.",
    items: ["Accounts in your name", "Policy-checked copy", "Attendance tracking", "Dashboard provisioned"],
  },
  {
    week: "Weeks 4–8",
    title: "Launch + optimize",
    copy: "Weekly reporting from ad spend to attended patients, with no-show recovery and reactivation running alongside acquisition.",
    items: ["Live monitoring", "Weekly reporting", "No-show recovery", "Lapsed-patient reactivation"],
  },
  {
    week: "Month 3",
    title: "You decide",
    copy: "We review cost per attended consult against lifetime value. Continue month-to-month or walk away with everything.",
    items: ["Review the math", "Compare CAC to LTV", "No surprise renewal", "Keep every asset"],
  },
];

const offers = [
  {
    name: "Compliance Audit Only",
    price: "$497",
    cadence: "one-time",
    intro: "Perfect if you just want to know what’s broken.",
    items: [
      "Ad account + website compliance review",
      "Meta and Google policy report",
      "FDA/FTC advertising risk assessment",
      "20–30 minute recorded walkthrough",
      "Agency-ready recommendations document",
    ],
    cta: "Get your audit",
    audit: true,
  },
  {
    name: "60-Day Pilot",
    price: "$1,997",
    cadence: "/mo · month-to-month after pilot",
    intro: "For owners who have been burned and need proof.",
    items: [
      "Everything in the compliance audit",
      "Ad accounts set up in your name",
      "Compliant campaign build + launch",
      "Cost-per-attended-consult reporting",
      "Custom dashboard you keep",
      "No-show recovery automation",
    ],
    cta: "Start 60-day pilot",
    featured: true,
  },
  {
    name: "Acquisition + Retention",
    price: "$2,997",
    cadence: "/mo · month-to-month",
    intro: "For established practices with patient leakage.",
    items: [
      "Everything in the 60-day pilot",
      "3–6 month reactivation campaigns",
      "Treatment-timed rebook sequences",
      "Patient retention tracking",
      "Monthly strategy call",
      "Quarterly LTV analysis",
    ],
    cta: "Book strategy call",
  },
];

const faqs = [
  {
    q: "What makes you different from every other agency saying the same thing?",
    a: "We put it in writing: month-to-month terms, client ownership of every asset, no auto-renewal, no cancellation period over 30 days, and ad accounts registered in your name from day one. Ask for our sample agreement before paying anything.",
  },
  {
    q: "How do I know you won’t disappear after month one?",
    a: "You don’t lock us in. We have to earn your business every 30 days. Weekly reports and real-time dashboard access mean you see what we see, when we see it.",
  },
  {
    q: "What if my ad account gets banned?",
    a: "If a compliance issue we caused triggers a ban, we fix it and cover the appeal cost. Policy monitoring is included, and campaigns are adjusted when Meta or Google changes the rules.",
  },
  {
    q: "Do you guarantee results?",
    a: "No. Guaranteed lead counts usually reward garbage leads or the wrong metric. We guarantee a compliant setup, transparent cost-per-attended-consult reporting, ownership of your assets, and month-to-month terms.",
  },
  {
    q: "What happens to my account, website and data if I cancel?",
    a: "You keep all of it forever. We remove ourselves as partners and hand over the documentation. Your accounts, hosting, patient list and dashboard access remain yours.",
  },
  {
    q: "Can you help with GLP-1 and weight-loss advertising?",
    a: "Yes. We navigate Meta restricted-data rules, Google restricted drug terms, FDA positioning, LegitScript requirements and before/after restrictions. Ongoing monitoring is available with Compliance Insurance.",
  },
  {
    q: "I’m a new practice with almost no budget. Can you help?",
    a: "Honest answer: below $2,000 per month total for fees and ad spend, we are probably not the right fit yet. Start with the free unit economics resources, learn your numbers, and come back when $3–5K per month can be deployed profitably.",
  },
  {
    q: "Which practice types do you work with?",
    a: "Cash-pay healthcare: med spas, aesthetics, DPC, functional medicine, chiropractic, cash-pay physical therapy, ketamine and mental health clinics, TRT, hormone optimization, IV therapy and wellness. Insurance-first practices usually need a different model.",
  },
];

function Brand() {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="MedAttract home">
      <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary font-display text-sm font-bold text-primary-foreground shadow-glow-primary">M</span>
      <span className="font-display text-lg font-bold text-foreground">MedAttract</span>
    </Link>
  );
}

function SectionHeading({ eyebrow, title, copy }: { eyebrow: string; title: string; copy?: string }) {
  return (
    <div className="max-w-3xl">
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">{eyebrow}</p>
      <h2 className="mt-3 font-display text-3xl font-bold leading-tight text-foreground md:text-5xl">{title}</h2>
      {copy && <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">{copy}</p>}
    </div>
  );
}

function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-border/50 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 lg:px-8">
          <Brand />
          <nav className="hidden items-center gap-7 text-sm font-semibold text-muted-foreground lg:flex" aria-label="Main navigation">
            <a href="#difference" className="transition-colors hover:text-foreground">Why us</a>
            <a href="#pilot" className="transition-colors hover:text-foreground">60-day pilot</a>
            <a href="#pricing" className="transition-colors hover:text-foreground">Pricing</a>
            <a href="#faq" className="transition-colors hover:text-foreground">FAQ</a>
          </nav>
          <div className="hidden items-center gap-2 lg:flex">
            <Button variant="ghost" asChild><Link to="/demo">View live dashboard</Link></Button>
            <Button asChild><Link to="/audit">Start with an audit <ArrowRight /></Link></Button>
          </div>
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? "Close menu" : "Open menu"}>
            {menuOpen ? <X /> : <Menu />}
          </Button>
        </div>
        {menuOpen && (
          <nav className="border-t border-border bg-background px-5 py-5 lg:hidden" aria-label="Mobile navigation">
            <div className="flex flex-col gap-1">
              {[['#difference', 'Why us'], ['#pilot', '60-day pilot'], ['#pricing', 'Pricing'], ['#faq', 'FAQ']].map(([href, label]) => (
                <a key={href} href={href} onClick={() => setMenuOpen(false)} className="rounded-md px-3 py-3 text-sm font-semibold hover:bg-accent">{label}</a>
              ))}
              <Button className="mt-3" asChild><Link to="/audit">Start with an audit <ArrowRight /></Link></Button>
              <Button className="mt-2" variant="outline" asChild><Link to="/demo">View live dashboard <ArrowRight /></Link></Button>
            </div>
          </nav>
        )}
      </header>

      <main>
        <section className="relative min-h-[92vh] overflow-hidden bg-foreground pt-16 text-primary-foreground">
          <img src={clinicOwnerImage} alt="Clinic owner reviewing practice performance on a tablet" width={1920} height={1280} className="absolute inset-0 h-full w-full object-cover object-[64%_center] opacity-70" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,var(--foreground)_0%,color-mix(in_oklab,var(--foreground)_94%,transparent)_38%,color-mix(in_oklab,var(--foreground)_25%,transparent)_72%,color-mix(in_oklab,var(--foreground)_8%,transparent)_100%)]" />
          <div className="relative mx-auto flex min-h-[calc(92vh-4rem)] max-w-7xl items-center px-5 py-20 lg:px-8">
            <div className="max-w-3xl">
              <div className="mb-6 inline-flex items-center gap-2 border-l-2 border-laser pl-3 text-xs font-bold uppercase tracking-[0.14em] text-laser">
                Marketing for cash-pay healthcare
              </div>
              <h1 className="font-display text-5xl font-bold leading-[1.02] text-primary-foreground md:text-7xl">
                You’ve been burned by marketing agencies before.
                <span className="mt-3 block text-laser">We know. We read the complaints.</span>
              </h1>
              <p className="mt-7 max-w-2xl text-lg leading-8 text-primary-foreground/80 md:text-xl">
                Month-to-month marketing for med spas and cash-pay clinics that tracks actual patients in chairs—not leads, clicks or “brand awareness.”
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Button size="lg" className="h-12 bg-laser px-6 text-secondary-foreground hover:bg-laser/90" asChild><a href="#difference">See how we’re different <ArrowRight /></a></Button>
                <Button size="lg" variant="outline" className="h-12 border-primary-foreground/35 bg-primary-foreground/10 px-6 text-primary-foreground hover:bg-primary-foreground/20 hover:text-primary-foreground" asChild><a href="#pilot">60-day pilot program <ChevronRight /></a></Button>
              </div>
              <div className="mt-10 grid max-w-2xl grid-cols-2 gap-x-6 gap-y-3 border-t border-primary-foreground/20 pt-6 text-xs font-semibold uppercase tracking-[0.08em] text-primary-foreground/75 sm:grid-cols-4">
                {['No contracts', 'You own everything', 'Compliance-first', 'Real math'].map((item) => <span key={item} className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-laser" />{item}</span>)}
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-border bg-card py-24 md:py-32">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <SectionHeading eyebrow="The agency playbook" title="Let me guess what happened…" />
            <div className="mt-14 grid border-y border-border md:grid-cols-3">
              {problems.map((problem, index) => (
                <article key={problem.number} className={`py-8 md:px-8 md:py-10 ${index > 0 ? 'border-t border-border md:border-l md:border-t-0' : ''}`}>
                  <span className="font-display text-sm font-bold text-coral-alert">{problem.number}</span>
                  <h3 className="mt-8 font-display text-xl font-bold">{problem.title}</h3>
                  <p className="mt-4 text-sm leading-7 text-muted-foreground">{problem.copy}</p>
                </article>
              ))}
            </div>
            <div className="mt-10 max-w-4xl border-l-4 border-primary bg-surface-low p-6 md:p-8">
              <p className="font-display text-xl font-semibold">Does this sound familiar?</p>
              <p className="mt-2 leading-7 text-muted-foreground">Our research of 400+ public med spa owner complaints found this pattern again and again. You’re not alone. And you’re not crazy.</p>
            </div>
          </div>
        </section>

        <section id="difference" className="scroll-mt-20 py-24 md:py-32">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <SectionHeading eyebrow="A different operating model" title="What if marketing worked for you—not to you?" copy="Five commitments designed to remove the traps, blind spots and fuzzy math that cash-pay practice owners have learned to expect." />
            <div className="mt-16 divide-y divide-border border-y border-border">
              {differences.map((difference, index) => (
                <article key={difference.title} className="grid gap-6 py-9 md:grid-cols-[80px_1fr_1.5fr] md:items-start md:py-11">
                  <span className="font-display text-3xl font-bold text-primary-fixed">0{index + 1}</span>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-primary">{difference.kicker}</p>
                    <h3 className="mt-2 font-display text-2xl font-bold">{difference.title}</h3>
                  </div>
                  <ul className="grid gap-3 sm:grid-cols-2">
                    {difference.items.map((item) => <li key={item} className="flex gap-3 text-sm leading-6 text-muted-foreground"><CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-clinical" />{item}</li>)}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-foreground py-24 text-primary-foreground md:py-32">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-laser">Representative client stories</p>
            <h2 className="mt-3 max-w-3xl font-display text-3xl font-bold leading-tight md:text-5xl">“You’re not like other agencies.”</h2>
            <p className="mt-4 text-primary-foreground/60">The exact words we want to earn. Names withheld in this preview.</p>
            <div className="mt-14 grid gap-px overflow-hidden rounded-lg bg-primary-foreground/15 lg:grid-cols-3">
              {testimonials.map((testimonial) => (
                <article key={testimonial.role} className="flex flex-col bg-foreground p-7 md:p-8">
                  <Quote className="h-8 w-8 text-laser" />
                  <blockquote className="mt-6 flex-1 text-base leading-8 text-primary-foreground/80">“{testimonial.quote}”</blockquote>
                  <p className="mt-7 text-xs font-bold uppercase tracking-[0.1em] text-primary-foreground">{testimonial.role}</p>
                  <div className="mt-8 border-t border-primary-foreground/15 pt-5">
                    <div className="font-display text-3xl font-bold text-laser">{testimonial.metric}</div>
                    <div className="mt-1 text-xs text-primary-foreground/60">{testimonial.label}</div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="pilot" className="scroll-mt-20 py-24 md:py-32">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <SectionHeading eyebrow="How it works" title="The 60-day pilot: prove it works before you commit" copy="No games. No tricks. No gotchas. We build the system, measure the full patient journey and let the economics make the decision." />
            <div className="mt-16 grid gap-4 lg:grid-cols-4">
              {pilotSteps.map((step, index) => (
                <article key={step.week} className="relative rounded-lg border border-border bg-card p-6 shadow-clinical">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-primary-fixed px-3 py-1 text-[11px] font-bold uppercase text-primary">{step.week}</span>
                    <span className="font-display text-sm font-bold text-muted-foreground">0{index + 1}</span>
                  </div>
                  <h3 className="mt-8 font-display text-xl font-bold">{step.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{step.copy}</p>
                  <ul className="mt-6 space-y-2.5 border-t border-border pt-5">
                    {step.items.map((item) => <li key={item} className="flex gap-2 text-xs font-medium"><Check className="h-3.5 w-3.5 text-primary" />{item}</li>)}
                  </ul>
                </article>
              ))}
            </div>
            <div className="mt-12 overflow-hidden rounded-lg border border-border bg-card shadow-clinical">
              <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
                <div className="flex flex-col justify-between bg-primary p-8 text-primary-foreground md:p-10">
                  <div>
                    <BarChart3 className="h-8 w-8 text-laser" />
                    <h3 className="mt-6 font-display text-2xl font-bold">See the math before the sales call.</h3>
                    <p className="mt-3 leading-7 text-primary-foreground/75">Open the same product experience clinics use to trace spend through booked and attended visits.</p>
                  </div>
                  <Button className="mt-8 w-fit bg-laser text-secondary-foreground hover:bg-laser/90" asChild><Link to="/demo">Explore live dashboard <ArrowRight /></Link></Button>
                </div>
                <div className="grid gap-3 p-6 sm:grid-cols-3 md:p-10">
                  {[['$82', 'Cost per attended infusion'], ['35.7%', 'Membership conversion'], ['5.4:1', 'Blended LTV:CAC']].map(([value, label]) => (
                    <div key={label} className="rounded-lg bg-surface-low p-5"><div className="font-display text-3xl font-bold text-primary">{value}</div><div className="mt-2 text-xs font-semibold leading-5 text-muted-foreground">{label}</div></div>
                  ))}
                  <p className="sm:col-span-3 text-xs text-muted-foreground">Illustrative dashboard data from the fictional Vitalis Drip Lounge demo.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="pricing" className="scroll-mt-20 border-y border-border bg-surface-low py-24 md:py-32">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <SectionHeading eyebrow="Choose your path" title="Start with proof. Scale when the math works." copy="Every engagement is designed to reduce your risk, preserve your ownership and make the next decision obvious." />
            <div className="mt-14 grid gap-5 lg:grid-cols-3">
              {offers.map((offer) => (
                <article key={offer.name} className={`relative flex flex-col rounded-lg border bg-card p-7 ${offer.featured ? 'border-primary shadow-clinical-float' : 'border-border shadow-clinical'}`}>
                  {offer.featured && <span className="absolute right-5 top-5 rounded-full bg-primary px-3 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-primary-foreground">Most popular</span>}
                  <h3 className="pr-24 font-display text-xl font-bold">{offer.name}</h3>
                  <div className="mt-7 flex items-end gap-2"><span className="font-display text-4xl font-bold">{offer.price}</span><span className="pb-1 text-xs text-muted-foreground">{offer.cadence}</span></div>
                  <p className="mt-4 min-h-12 text-sm leading-6 text-muted-foreground">{offer.intro}</p>
                  <ul className="mt-7 flex-1 space-y-3 border-t border-border pt-6">
                    {offer.items.map((item) => <li key={item} className="flex gap-2.5 text-sm"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-clinical" />{item}</li>)}
                  </ul>
                  <Button className="mt-8 h-11 w-full" variant={offer.featured ? 'default' : 'outline'} asChild>{offer.audit ? <Link to="/audit">{offer.cta} <ArrowRight /></Link> : <a href="mailto:hello@medattract.com?subject=MedAttract%20inquiry">{offer.cta} <ArrowRight /></a>}</Button>
                </article>
              ))}
            </div>
            <div className="mt-5 grid gap-6 rounded-lg border border-border bg-card p-7 md:grid-cols-[1fr_auto] md:items-center">
              <div>
                <div className="flex items-center gap-2 text-primary"><ShieldCheck className="h-5 w-5" /><span className="text-xs font-bold uppercase tracking-[0.1em]">Add-on · $497/mo</span></div>
                <h3 className="mt-3 font-display text-xl font-bold">Compliance Insurance</h3>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">Monthly policy monitoring, pre-launch creative review, ban appeals and recovery, FDA warning-letter navigation, and first access to policy updates.</p>
              </div>
              <Button variant="outline" asChild><a href="mailto:hello@medattract.com?subject=Compliance%20Insurance">Add to plan <ArrowRight /></a></Button>
            </div>
          </div>
        </section>

        <section id="faq" className="scroll-mt-20 py-24 md:py-32">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-[0.72fr_1.28fr] lg:px-8">
            <div>
              <SectionHeading eyebrow="Straight answers" title="Questions from burned practice owners" />
              <p className="mt-5 leading-7 text-muted-foreground">No inflated promises. No evasive contract language. Just the questions we would ask before hiring anyone.</p>
            </div>
            <Accordion type="single" collapsible className="border-t border-border">
              {faqs.map((faq, index) => (
                <AccordionItem key={faq.q} value={`faq-${index}`}>
                  <AccordionTrigger className="py-6 pr-2 font-display text-base font-bold hover:no-underline md:text-lg">{faq.q}</AccordionTrigger>
                  <AccordionContent className="max-w-3xl pb-6 text-sm leading-7 text-muted-foreground">{faq.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        <section className="bg-primary py-20 text-primary-foreground md:py-28">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:items-end">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-laser">Your move</p>
                <h2 className="mt-3 font-display text-4xl font-bold leading-tight md:text-6xl">Ready to try marketing that doesn’t suck?</h2>
                <p className="mt-5 max-w-xl text-lg leading-8 text-primary-foreground/75">Start with a $497 audit, or give us 60 days to prove the full system works. Either way, you keep what we build.</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Button size="lg" className="h-auto min-h-14 bg-laser px-6 text-secondary-foreground hover:bg-laser/90" asChild><Link to="/audit">Get compliance audit <ArrowRight /></Link></Button>
                <Button size="lg" variant="outline" className="h-auto min-h-14 border-primary-foreground/35 bg-primary-foreground/10 px-6 text-primary-foreground hover:bg-primary-foreground/20 hover:text-primary-foreground" asChild><a href="mailto:hello@medattract.com?subject=60-Day%20Pilot">Start 60-day pilot <ArrowRight /></a></Button>
                <a href="mailto:hello@medattract.com?subject=20-Minute%20Clarity%20Call" className="sm:col-span-2 text-center text-sm font-semibold text-primary-foreground/80 underline underline-offset-4">Questions first? Book a 20-minute clarity call. No pitch.</a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-foreground py-16 text-primary-foreground">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="grid gap-12 border-b border-primary-foreground/15 pb-12 lg:grid-cols-[1.2fr_1fr_0.8fr]">
            <div><Brand /><p className="mt-5 max-w-md text-sm leading-6 text-primary-foreground/60">Month-to-month acquisition and retention for cash-pay healthcare, measured in attended patients and lifetime value.</p></div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-laser">Our promises, in writing</p>
              <ul className="mt-5 grid gap-3 text-sm text-primary-foreground/70 sm:grid-cols-2 lg:grid-cols-1">
                {['Month-to-month agreements', 'You own every asset', 'No cancellation penalties', 'Attended-consult reporting', 'Compliance-first operations', 'Real human account team'].map((item) => <li key={item} className="flex gap-2"><Check className="h-4 w-4 text-emerald-clinical" />{item}</li>)}
              </ul>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-laser">Free resources</p>
              <ul className="mt-5 space-y-3 text-sm text-primary-foreground/70">
                {['Unit Economics Calculator', 'Agency Red Flags Checklist', 'Med Spa Compliance Guide', 'Monthly Policy Newsletter'].map((item) => <li key={item}><a href="mailto:hello@medattract.com?subject=Free%20resource%20request" className="hover:text-primary-foreground">{item}</a></li>)}
              </ul>
            </div>
          </div>
          <div className="flex flex-col gap-3 pt-7 text-xs text-primary-foreground/50 sm:flex-row sm:items-center sm:justify-between"><p>© 2026 MedAttract. Built for cash-pay healthcare.</p><Link to="/demo" className="inline-flex items-center gap-1 hover:text-primary-foreground">Open product demo <ArrowRight className="h-3 w-3" /></Link></div>
        </div>
      </footer>
    </div>
  );
}

export { HomePage };