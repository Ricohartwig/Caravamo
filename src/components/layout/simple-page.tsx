import type { ReactNode } from "react";

export function SimplePage({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 outline-none sm:px-6"
    >
      <h1 className="text-3xl font-semibold">{title}</h1>
      <div className="text-muted-foreground mt-4 space-y-3">{children}</div>
    </main>
  );
}
