"use client";
import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import { cn } from "@/lib/utils";

export const Sheet = Dialog.Root;
export const SheetTrigger = Dialog.Trigger;
export const SheetClose = Dialog.Close;

/** Fährt mobil von unten ein, ab md von rechts. */
export function SheetContent({ title, description, children, footer, className }: { title: string; description?: string; children: React.ReactNode; footer?: React.ReactNode; className?: string }) {
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-50 bg-primary-dark/60 animate-[fade_.15s]" />
      <Dialog.Content
        {...(description ? {} : { "aria-describedby": undefined })}
        className={cn(
          "fixed z-50 flex flex-col bg-background outline-none",
          "inset-x-0 bottom-0 max-h-[92dvh] rounded-t-lg animate-[sheet-up_.22s_ease-out]",
          "md:inset-y-0 md:right-0 md:left-auto md:max-h-none md:w-[28rem] md:rounded-none md:animate-[sheet-left_.22s_ease-out]",
          className,
        )}
      >
        <div className="flex items-center justify-between gap-4 border-b px-5 py-3">
          <Dialog.Title className="text-xl">{title}</Dialog.Title>
          <Dialog.Close className="-mr-2 grid size-11 place-items-center rounded-md hover:bg-muted" aria-label="Schließen"><X className="size-5" /></Dialog.Close>
        </div>
        {description && <Dialog.Description className="px-5 pt-4 text-muted-foreground">{description}</Dialog.Description>}
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5">{children}</div>
        {footer && <div className="border-t bg-background px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">{footer}</div>}
      </Dialog.Content>
    </Dialog.Portal>
  );
}
