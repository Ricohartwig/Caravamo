import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export function PhotoGallery({
  title,
  urls,
  galleryId,
}: {
  title: string;
  urls: readonly string[];
  galleryId: string;
}) {
  const current = urls[0];
  const several = urls.length > 1;
  const zoomId = `zoom-${galleryId}`;
  const allId = `all-${galleryId}`;
  const rootId = `photos-${galleryId}`;
  const gridThumbs = urls.slice(1, 5);
  const total = urls.length;

  if (!current) {
    return null;
  }

  return (
    <div id={rootId}>
      <div className="relative min-w-0 max-w-full lg:hidden">
        <ul
          data-photo-strip
          className="flex max-w-full snap-x snap-mandatory overflow-x-auto rounded-xl bg-sand [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {urls.map((url, index) => (
            <li key={`${url}-${index}`} className="w-full shrink-0 snap-center">
              <button
                type="button"
                data-photo-open="zoom"
                data-photo-zoom={index}
                aria-label={`Bild ${index + 1} vergrößern`}
                className="relative block aspect-[16/10] w-full"
              >
                <Image
                  src={url}
                  alt={`${title}, Bild ${index + 1} von ${total}`}
                  fill
                  sizes="100vw"
                  className="object-cover"
                  priority={index === 0}
                />
              </button>
            </li>
          ))}
        </ul>
        {several ? (
          <>
            <StripButton label="Vorheriges Bild" className="left-3" dir={-1} />
            <StripButton label="Nächstes Bild" className="right-3" dir={1} />
          </>
        ) : null}
        <button
          type="button"
          data-photo-open="all"
          className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-md bg-ink/80 px-2.5 py-1.5 text-xs font-semibold text-foam backdrop-blur-sm hover:bg-ink"
        >
          <span data-photo-count>
            1 / {total} Fotos
          </span>
          <span aria-hidden="true">→</span>
        </button>
      </div>

      <div className="hidden gap-2 lg:grid lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <button
          type="button"
          data-photo-open="zoom"
          data-photo-zoom={0}
          aria-label="Hauptbild vergrößern"
          className="relative block aspect-[16/10] overflow-hidden rounded-xl bg-sand"
        >
          <Image
            src={current}
            alt={`${title}, Bild 1 von ${total}`}
            fill
            sizes="(min-width: 1024px) 48vw, 100vw"
            className="object-cover"
            priority
          />
        </button>
        <div className="relative grid grid-cols-2 grid-rows-2 gap-2">
          {Array.from({ length: 4 }).map((_, index) => {
            const url = gridThumbs[index];
            if (!url) {
              return <div key={`empty-${index}`} className="rounded-xl bg-sand/60" aria-hidden="true" />;
            }
            const photoIndex = index + 1;
            return (
              <button
                key={`${url}-desk-${index}`}
                type="button"
                data-photo-open="zoom"
                data-photo-zoom={photoIndex}
                aria-label={`Bild ${photoIndex + 1} vergrößern`}
                className="relative block min-h-0 overflow-hidden rounded-xl bg-sand"
              >
                <Image src={url} alt="" fill sizes="20vw" className="object-cover" />
              </button>
            );
          })}
          <div className="pointer-events-none absolute right-2 bottom-2">
            <button
              type="button"
              data-photo-open="all"
              className="pointer-events-auto inline-flex items-center gap-1 rounded-md bg-ink/80 px-2.5 py-1.5 text-xs font-semibold text-foam backdrop-blur-sm hover:bg-ink"
            >
              1 / {total} Fotos
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </div>

      <dialog id={allId} className="m-auto w-[min(100%-1.5rem,72rem)] rounded-2xl bg-ink p-3 text-foam backdrop:bg-ink/80 sm:p-4">
        <DialogBar title={`Alle Bilder (${total})`} />
        <ul className="grid max-h-[75vh] grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3 md:grid-cols-4">
          {urls.map((url, index) => (
            <li key={`${url}-all-${index}`}>
              <button
                type="button"
                data-photo-index={index}
                aria-label={`Bild ${index + 1} vergrößern`}
                className="relative block aspect-[16/10] w-full overflow-hidden rounded-xl"
              >
                <Image src={url} alt="" fill sizes="25vw" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      </dialog>

      <dialog id={zoomId} className="m-auto w-[min(100%-1.5rem,72rem)] rounded-2xl bg-ink p-3 text-foam backdrop:bg-ink/80 sm:p-4">
        <DialogBar title="Vergrößerte Ansicht" />
        <div className="relative">
          <ul data-photo-zoom-strip className="flex h-[min(72vh,680px)] snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {urls.map((url, index) => (
              <li key={`${url}-zoom-${index}`} className="relative h-full w-full shrink-0 snap-center">
                <Image
                  src={url}
                  alt={`${title}, Bild ${index + 1} von ${total}`}
                  fill
                  sizes="90vw"
                  className="object-contain"
                />
              </li>
            ))}
          </ul>
          {several ? (
            <>
              <StripButton label="Vorheriges Bild" className="left-3" dir={-1} zoom />
              <StripButton label="Nächstes Bild" className="right-3" dir={1} zoom />
            </>
          ) : null}
        </div>
      </dialog>
      <script
        dangerouslySetInnerHTML={{
          __html: galleryScript(rootId, zoomId, allId, total),
        }}
      />
    </div>
  );
}

function DialogBar({ title }: { title: string }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <p className="text-sm font-semibold">{title}</p>
      <button
        type="button"
        data-photo-close
        className="inline-flex size-10 items-center justify-center rounded-xl hover:bg-white/10"
      >
        <X aria-hidden="true" className="size-5" />
        <span className="sr-only">Schließen</span>
      </button>
    </div>
  );
}

function StripButton({
  label,
  className,
  dir,
  zoom = false,
}: {
  label: string;
  className: string;
  dir: number;
  zoom?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      data-photo-dir={dir}
      data-photo-zoom-dir={zoom ? "" : undefined}
      className={`absolute top-1/2 z-10 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-foam/95 text-ink shadow hover:bg-foam ${className}`}
    >
      {dir < 0 ? <ChevronLeft aria-hidden="true" className="size-5" /> : <ChevronRight aria-hidden="true" className="size-5" />}
    </button>
  );
}

function galleryScript(rootId: string, zoomId: string, allId: string, total: number): string {
  return `
(function () {
  var root = document.getElementById(${JSON.stringify(rootId)});
  var zoom = document.getElementById(${JSON.stringify(zoomId)});
  var all = document.getElementById(${JSON.stringify(allId)});
  if (!root || root.getAttribute("data-ready") === "1") return;
  root.setAttribute("data-ready", "1");
  var strip = root.querySelector("[data-photo-strip]");
  var count = root.querySelector("[data-photo-count]");
  var zoomStrip = zoom ? zoom.querySelector("[data-photo-zoom-strip]") : null;
  var total = ${total};
  function place(list, index, behavior) {
    if (!list || list.clientWidth <= 0) return;
    var max = list.children.length - 1;
    var next = Math.max(0, Math.min(max, index));
    list.scrollTo({ left: next * list.clientWidth, behavior: behavior || "smooth" });
  }
  function current() {
    if (!strip || strip.clientWidth <= 0) return 0;
    return Math.round(strip.scrollLeft / (strip.clientWidth || 1));
  }
  function paint() {
    if (!count) return;
    count.textContent = (current() + 1) + " / " + total + " Fotos";
  }
  if (strip) strip.addEventListener("scroll", paint);
  function openZoom(index) {
    if (!zoom) return;
    if (all && all.open) all.close();
    if (!zoom.open) zoom.showModal();
    setTimeout(function () {
      place(zoomStrip, index, "auto");
      place(strip, index, "auto");
      paint();
    }, 30);
  }
  root.addEventListener("click", function (event) {
    var button = event.target.closest("button");
    if (!button) return;
    var dialog = button.closest("dialog");
    if (button.hasAttribute("data-photo-close") && dialog) dialog.close();
    if (dialog === zoom && button.hasAttribute("data-photo-zoom-dir") && zoomStrip) {
      var width = zoomStrip.clientWidth || 1;
      var next = Math.round(zoomStrip.scrollLeft / width) + Number(button.getAttribute("data-photo-dir"));
      place(zoomStrip, next);
      place(strip, next);
      paint();
      return;
    }
    if (!root.contains(button) || dialog) return;
    if (button.hasAttribute("data-photo-dir")) {
      place(strip, current() + Number(button.getAttribute("data-photo-dir")));
    }
    if (button.getAttribute("data-photo-open") === "all" && all && !all.open) all.showModal();
    if (button.getAttribute("data-photo-open") === "zoom") {
      var chosen = button.getAttribute("data-photo-zoom");
      openZoom(chosen === "current" ? current() : Number(chosen));
    }
  });
  if (all) {
    all.addEventListener("click", function (event) {
      var button = event.target.closest("[data-photo-index]");
      if (!button) return;
      var index = Number(button.getAttribute("data-photo-index"));
      place(strip, index);
      openZoom(index);
    });
  }
})();
`;
}
