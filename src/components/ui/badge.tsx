import { BadgeCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const tones = {
  neutral: "bg-muted text-foreground",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-[#6b4700]",
  danger: "bg-destructive-soft text-destructive",
  accent: "bg-accent text-accent-foreground",
  primary: "bg-primary text-primary-foreground",
};

export const Badge = ({ tone = "neutral", className, ...props }: React.ComponentProps<"span"> & { tone?: keyof typeof tones }) => (
  <span className={cn("inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-[0.92rem] leading-snug font-medium whitespace-nowrap", tones[tone], className)} {...props} />
);

export const VerifiedMark = ({ label = "Geprüfter Händler", className }: { label?: string; className?: string }) => (
  <span className={cn("inline-flex items-center gap-1 font-medium text-success", className)}>
    <BadgeCheck aria-hidden className="size-[1.15em] shrink-0" />
    {label}
  </span>
);

export function Notice({ tone = "neutral", title, children, className }: { tone?: "neutral" | "success" | "warning" | "danger"; title?: string; children?: React.ReactNode; className?: string }) {
  return (
    <div role={tone === "danger" ? "alert" : undefined} className={cn("rounded-md px-4 py-3", tones[tone], "whitespace-normal text-foreground", className)}>
      {title && <p className="font-semibold">{title}</p>}
      {children && <div className="text-[1rem]">{children}</div>}
    </div>
  );
}
