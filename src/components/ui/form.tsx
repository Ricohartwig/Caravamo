import { ChevronDown } from "lucide-react";
import { useId } from "react";
import { cn } from "@/lib/utils";

const control = "w-full rounded-md border border-input bg-background text-foreground transition-colors placeholder:text-muted-foreground/80 hover:border-primary disabled:bg-muted disabled:text-muted-foreground aria-invalid:border-destructive";

export const Input = ({ className, ...props }: React.ComponentProps<"input">) => <input className={cn(control, "h-11 px-3", className)} {...props} />;

export const Textarea = ({ className, ...props }: React.ComponentProps<"textarea">) => <textarea className={cn(control, "min-h-32 px-3 py-2.5", className)} {...props} />;

export const Select = ({ className, children, ...props }: React.ComponentProps<"select">) => (
  <span className="relative block">
    <select className={cn(control, "h-11 appearance-none pr-9 pl-3", className)} {...props}>{children}</select>
    <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
  </span>
);

/** Beschriftung, Hinweis und Fehlermeldung für genau ein Eingabefeld. */
export function Field({ label, hint, error, optional, className, children }: {
  label: string; hint?: React.ReactNode; error?: string; optional?: boolean; className?: string;
  children: (props: { id: string; "aria-describedby"?: string; "aria-invalid"?: true }) => React.ReactNode;
}) {
  const id = useId();
  const described = [hint && `${id}-h`, error && `${id}-e`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cn("grid content-start gap-1.5", className)}>
      <label htmlFor={id} className="font-medium leading-snug">
        {label}
        {optional && <span className="font-normal text-muted-foreground"> (optional)</span>}
      </label>
      {children({ id, "aria-describedby": described, "aria-invalid": error ? true : undefined })}
      {hint && <p id={`${id}-h`} className="text-[0.95rem] leading-snug text-muted-foreground">{hint}</p>}
      {error && <p id={`${id}-e`} role="alert" className="text-[0.95rem] leading-snug font-medium text-destructive">{error}</p>}
    </div>
  );
}

export function Checkbox({ label, className, ...props }: Omit<React.ComponentProps<"input">, "type"> & { label: React.ReactNode }) {
  return (
    <label className={cn("flex cursor-pointer items-start gap-2.5 py-1 leading-snug", className)}>
      <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-primary" {...props} />
      <span>{label}</span>
    </label>
  );
}

/** Auswahl als Schaltflächen, z. B. Ja/Nein oder wenige Alternativen. */
export function Segmented<T extends string>({ name, legend, value, onChange, options, className, hideLegend }: {
  name: string; legend: string; value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; className?: string; hideLegend?: boolean;
}) {
  return (
    <fieldset className={cn("min-w-0", className)}>
      <legend className={cn("mb-1.5 font-medium leading-snug", hideLegend && "sr-only")}>{legend}</legend>
      <div className="flex rounded-md border border-input bg-background p-1">
        {options.map((o) => (
          <label key={o.value} className="flex h-8.5 flex-1 cursor-pointer items-center justify-center rounded-sm px-3 text-center leading-none whitespace-nowrap has-checked:bg-primary has-checked:font-semibold has-checked:text-primary-foreground has-focus-visible:outline-3 has-focus-visible:outline-ring">
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="sr-only" />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
