import { Link2, MessageCircle, Printer, Share2 } from "lucide-react";
import { absoluteUrl } from "@/lib/site";

export function ListingShare({
  title,
  path,
  variant = "buttons",
}: {
  title: string;
  path: string;
  variant?: "buttons" | "utility";
}) {
  const url = absoluteUrl(path);
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`;
  const rootId = `teilen-${path.replace(/[^a-z0-9]+/gi, "-")}`;

  if (variant === "utility") {
    return (
      <div id={rootId} className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <details className="relative">
          <summary className="flex cursor-pointer list-none items-center gap-1.5 font-medium text-muted hover:text-ink [&::-webkit-details-marker]:hidden">
            <Share2 aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
            Teilen
          </summary>
          <div className="absolute right-0 z-20 mt-2 flex min-w-[11rem] flex-col gap-1 rounded-xl border border-line bg-card p-2 shadow-lg">
            <a
              href={whatsapp}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium hover:bg-sand"
            >
              <MessageCircle aria-hidden="true" className="size-4 text-pine" />
              WhatsApp
            </a>
            <button
              type="button"
              data-copy={url}
              className="inline-flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm font-medium hover:bg-sand"
            >
              <Link2 aria-hidden="true" className="size-4 text-pine" />
              <span data-copy-label>Link kopieren</span>
            </button>
          </div>
        </details>
        <button
          type="button"
          data-print
          className="inline-flex items-center gap-1.5 font-medium text-muted hover:text-ink"
        >
          <Printer aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
          Drucken
        </button>
        <CopyScript rootId={rootId} />
      </div>
    );
  }

  return (
    <div id={rootId} className="flex flex-wrap gap-2">
      <a href={whatsapp} target="_blank" rel="noreferrer" className="btn-secondary h-10">
        <MessageCircle aria-hidden="true" className="size-4 text-pine" />
        WhatsApp
      </a>
      <button type="button" data-copy={url} className="btn-secondary h-10">
        <Link2 aria-hidden="true" className="size-4 text-pine" />
        <span data-copy-label>Link kopieren</span>
      </button>
      <CopyScript rootId={rootId} />
    </div>
  );
}

function CopyScript({ rootId }: { rootId: string }) {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `(function(){var root=document.getElementById(${JSON.stringify(rootId)});if(!root||root.getAttribute("data-ready")==="1")return;root.setAttribute("data-ready","1");root.addEventListener("click",function(event){var printBtn=event.target.closest("[data-print]");if(printBtn&&root.contains(printBtn)){window.print();return;}var button=event.target.closest("[data-copy]");if(!button||!root.contains(button))return;var url=button.getAttribute("data-copy")||"";var label=button.querySelector("[data-copy-label]");function done(){if(label)label.textContent="Link kopiert";}function fallback(){var input=document.createElement("textarea");input.value=url;document.body.appendChild(input);input.select();try{document.execCommand("copy");done();}catch(error){}input.remove();}if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(url).then(done).catch(fallback);}else{fallback();}});})();`,
      }}
    />
  );
}
