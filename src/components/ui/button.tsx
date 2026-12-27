import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-semibold transition-colors disabled:opacity-55 [&_svg]:size-[1.15em] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary-dark",
        accent: "bg-accent text-accent-foreground hover:bg-accent-hover",
        outline: "border border-input bg-background hover:border-primary hover:bg-muted",
        ghost: "hover:bg-muted",
        destructive: "border border-destructive/40 text-destructive hover:bg-destructive-soft",
        link: "h-auto! p-0! underline underline-offset-4 decoration-1 hover:decoration-2",
      },
      size: { sm: "h-9 px-3 text-[0.95rem]", md: "h-11 px-4", lg: "h-13 px-6 text-lg", icon: "size-11" },
    },
    defaultVariants: { variant: "default", size: "md" },
  },
);

type Props = React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({ className, variant, size, asChild, ...props }: Props) {
  const Comp = asChild ? Slot.Root : "button";
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...(asChild ? {} : { type: props.type ?? "button" })} {...props} />;
}
