import { useState } from "react";
import { CalendarDays, Check } from "lucide-react";
import { toast } from "sonner";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { formatRange, rangeLabel, rangePresets, useDemoSettings } from "@/lib/demo-settings";

export function PeriodPicker({ className }: { className?: string }) {
  const { settings, update } = useDemoSettings();
  const [open, setOpen] = useState(false);
  const [start, setStart] = useState(settings.range.start);
  const [end, setEnd] = useState(settings.range.end);

  const applyPreset = (id: string) => {
    const preset = rangePresets.find((p) => p.id === id);
    if (!preset) return;
    update({ range: { preset: preset.id, start: preset.start, end: preset.end } });
    setStart(preset.start);
    setEnd(preset.end);
    setOpen(false);
    toast.success(`Reporting period set to ${preset.label}`);
  };

  const applyCustom = () => {
    if (!start || !end || start > end) {
      toast.error("Choose a start date that comes before the end date.");
      return;
    }
    update({ range: { preset: "custom", start, end } });
    setOpen(false);
    toast.success("Custom reporting period applied");
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          className={cn(
            "inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2.5 text-[13px] font-semibold shadow-clinical hover:bg-accent",
            className
          )}
        >
          <CalendarDays className="h-4 w-4 text-laser" />
          <span className="hidden sm:inline">{rangeLabel(settings.range)} ·</span>
          <span className="tabular-nums">{formatRange(settings.range)}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="pointer-events-auto w-72 p-3">
        <div className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
          Quick ranges
        </div>
        <div className="mt-2 flex flex-col gap-1">
          {rangePresets.map((p) => (
            <button
              key={p.id}
              onClick={() => applyPreset(p.id)}
              className={cn(
                "flex items-center justify-between rounded-lg px-3 py-2 text-left text-[13px] font-semibold hover:bg-accent",
                settings.range.preset === p.id && "bg-accent"
              )}
            >
              {p.label}
              {settings.range.preset === p.id && <Check className="h-3.5 w-3.5 text-laser" />}
            </button>
          ))}
        </div>

        <div className="mt-3 border-t border-border/60 pt-3">
          <div className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
            Custom range
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-1 text-[11px] text-muted-foreground">
              Start
              <input
                type="date"
                value={start}
                onChange={(e) => setStart(e.target.value)}
                className="h-9 rounded-lg border border-border bg-surface-low px-2 text-[12px] outline-none focus:border-laser/60"
              />
            </label>
            <label className="flex flex-col gap-1 text-[11px] text-muted-foreground">
              End
              <input
                type="date"
                value={end}
                onChange={(e) => setEnd(e.target.value)}
                className="h-9 rounded-lg border border-border bg-surface-low px-2 text-[12px] outline-none focus:border-laser/60"
              />
            </label>
          </div>
          <button
            onClick={applyCustom}
            className="mt-2.5 w-full rounded-lg bg-primary px-3 py-2 text-[12px] font-semibold text-primary-foreground hover:opacity-90"
          >
            Apply dates
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
