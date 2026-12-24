import { useEffect, useState, type ReactNode } from "react";
import { Pencil, Save, X } from "lucide-react";
import { toast } from "sonner";

type Props<T> = {
  title: string;
  description?: string;
  value: T;
  onSave: (next: T) => void;
  savedMessage?: string;
  children: (args: { draft: T; setDraft: (next: T) => void; editing: boolean }) => ReactNode;
  className?: string;
};

export function EditableCard<T>({
  title,
  description,
  value,
  onSave,
  savedMessage,
  children,
  className,
}: Props<T>) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<T>(value);

  useEffect(() => {
    if (!editing) setDraft(value);
  }, [value, editing]);

  const save = () => {
    onSave(draft);
    setEditing(false);
    toast.success(savedMessage ?? `${title} saved`);
  };

  return (
    <div
      className={
        "rounded-2xl border border-border/60 bg-card p-5 shadow-clinical " + (className ?? "")
      }
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold">{title}</h2>
          {description && <p className="mt-1 text-[13px] text-muted-foreground">{description}</p>}
        </div>
        {editing ? (
          <div className="flex shrink-0 items-center gap-2">
            <button
              onClick={() => {
                setDraft(value);
                setEditing(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-[12px] font-semibold text-muted-foreground hover:bg-accent"
            >
              <X className="h-3.5 w-3.5" />
              Cancel
            </button>
            <button
              onClick={save}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-[12px] font-semibold text-primary-foreground hover:opacity-90"
            >
              <Save className="h-3.5 w-3.5" />
              Save changes
            </button>
          </div>
        ) : (
          <button
            onClick={() => setEditing(true)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-[12px] font-semibold shadow-clinical hover:bg-accent"
          >
            <Pencil className="h-3.5 w-3.5 text-laser" />
            Edit
          </button>
        )}
      </div>
      <div className="mt-4">{children({ draft, setDraft, editing })}</div>
    </div>
  );
}

export function FieldRows({
  rows,
  editing,
  onChange,
  editableLabels = false,
}: {
  rows: { label: string; value: string }[];
  editing: boolean;
  onChange: (rows: { label: string; value: string }[]) => void;
  editableLabels?: boolean;
}) {
  const set = (i: number, patch: Partial<{ label: string; value: string }>) =>
    onChange(rows.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));

  return (
    <div className="flex flex-col gap-2">
      {rows.map((row, i) => (
        <div
          key={`${row.label}-${i}`}
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface-low px-4 py-3 text-[13px]"
        >
          {editing && editableLabels ? (
            <input
              value={row.label}
              onChange={(e) => set(i, { label: e.target.value })}
              className="h-9 min-w-0 flex-1 rounded-lg border border-border bg-card px-2 text-[13px] outline-none focus:border-laser/60"
            />
          ) : (
            <span className="text-muted-foreground">{row.label}</span>
          )}
          {editing ? (
            <input
              value={row.value}
              onChange={(e) => set(i, { value: e.target.value })}
              className="h-9 w-28 rounded-lg border border-border bg-card px-2 text-right text-[13px] font-semibold outline-none focus:border-laser/60"
            />
          ) : (
            <span className="font-display font-bold tabular-nums">{row.value}</span>
          )}
        </div>
      ))}
    </div>
  );
}
