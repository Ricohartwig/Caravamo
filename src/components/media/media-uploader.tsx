"use client";

import { useId, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Star, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  evaluateGvaCompliance,
  MEDIA_CATEGORY_LABELS,
  MEDIA_CATEGORY_TAGS,
  type MediaCategoryTag,
} from "@/lib/media-constants";
import { cn } from "cn";

export type MediaUploaderItem = {
  id: string;
  previewUrl: string;
  altText: string;
  categoryTag: MediaCategoryTag;
  sortOrder: number;
  isPrimary: boolean;
  gvaCompliant: boolean | null;
  gvaWarning: string | null;
  progress: number;
  status: "queued" | "uploading" | "ready" | "error";
  errorMessage?: string;
};

type MediaUploaderProps = {
  vehicleId?: string;
  initialItems?: MediaUploaderItem[];
  demoMode?: boolean;
};

async function readImageSize(
  file: File,
): Promise<{ width: number; height: number }> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () =>
        reject(new Error("Bild konnte nicht gelesen werden."));
      element.src = objectUrl;
    });
    return { width: image.naturalWidth, height: image.naturalHeight };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function uploadWithProgress(
  url: string,
  body: FormData,
  onProgress: (value: number) => void,
): Promise<Response> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    xhr.onload = () => {
      resolve(
        new Response(xhr.responseText, {
          status: xhr.status,
          headers: { "Content-Type": "application/json" },
        }),
      );
    };
    xhr.onerror = () => reject(new Error("Upload fehlgeschlagen."));
    xhr.send(body);
  });
}

export function MediaUploader({
  vehicleId,
  initialItems = [],
  demoMode = false,
}: MediaUploaderProps) {
  const inputId = useId();
  const liveId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<MediaUploaderItem[]>(initialItems);
  const [dragActive, setDragActive] = useState(false);
  const [announcement, setAnnouncement] = useState(
    "Bereit für den Upload von Fahrzeugfotos.",
  );
  const [defaultCategory, setDefaultCategory] =
    useState<MediaCategoryTag>("exterior");

  const sortedItems = useMemo(
    () => [...items].sort((a, b) => a.sortOrder - b.sortOrder),
    [items],
  );

  function announce(message: string) {
    setAnnouncement(message);
  }

  function reorder(fromIndex: number, toIndex: number) {
    setItems((current) => {
      const next = [...current].sort((a, b) => a.sortOrder - b.sortOrder);
      const [moved] = next.splice(fromIndex, 1);
      if (!moved) {
        return current;
      }
      next.splice(toIndex, 0, moved);
      return next.map((item, index) => ({ ...item, sortOrder: index }));
    });
  }

  async function persistOrder(nextItems: MediaUploaderItem[]) {
    if (demoMode || !vehicleId) {
      return;
    }
    await Promise.all(
      nextItems.map((item) =>
        fetch(`/api/media/${item.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sortOrder: item.sortOrder,
            isPrimary: item.isPrimary,
            categoryTag: item.categoryTag,
            altText: item.altText,
          }),
        }),
      ),
    );
  }

  async function handleFiles(fileList: FileList | File[]) {
    const files = Array.from(fileList);
    if (files.length === 0) {
      return;
    }

    announce(
      files.length === 1
        ? "1 Datei wird vorbereitet."
        : `${files.length} Dateien werden vorbereitet.`,
    );

    for (const file of files) {
      const localId = crypto.randomUUID();
      const previewUrl = URL.createObjectURL(file);
      let gvaCompliant: boolean | null = null;
      let gvaWarning: string | null = null;

      try {
        const size = await readImageSize(file);
        const evaluation = evaluateGvaCompliance(size.width, size.height);
        gvaCompliant = evaluation.gvaCompliant;
        gvaWarning = evaluation.warning;
      } catch {
        gvaWarning = "Bildabmessungen konnten lokal nicht gelesen werden.";
      }

      const queued: MediaUploaderItem = {
        id: localId,
        previewUrl,
        altText: file.name,
        categoryTag: defaultCategory,
        sortOrder: items.length,
        isPrimary: items.length === 0,
        gvaCompliant,
        gvaWarning,
        progress: demoMode ? 100 : 0,
        status: demoMode ? "ready" : "queued",
      };

      setItems((current) => [
        ...current,
        {
          ...queued,
          sortOrder: current.length,
          isPrimary: current.length === 0,
        },
      ]);

      if (demoMode || !vehicleId) {
        announce(
          gvaCompliant
            ? `${file.name} ist GVA-tauglich.`
            : `${file.name}: Auflösung zu gering für Google Vehicle Ads.`,
        );
        continue;
      }

      setItems((current) =>
        current.map((item) =>
          item.id === localId ? { ...item, status: "uploading" } : item,
        ),
      );

      try {
        const form = new FormData();
        form.set("file", file);
        form.set("vehicleId", vehicleId);
        form.set("categoryTag", defaultCategory);
        form.set("altText", file.name);
        const response = await uploadWithProgress(
          "/api/media/upload",
          form,
          (progress) => {
            setItems((current) =>
              current.map((item) =>
                item.id === localId ? { ...item, progress } : item,
              ),
            );
          },
        );
        const payload = (await response.json()) as {
          error?: string;
          media?: { id: string; gva_compliant: boolean };
          gvaWarning?: string | null;
        };
        if (!response.ok || !payload.media) {
          throw new Error(payload.error ?? "Upload fehlgeschlagen.");
        }

        URL.revokeObjectURL(previewUrl);
        setItems((current) =>
          current.map((item) =>
            item.id === localId
              ? {
                  ...item,
                  id: payload.media!.id,
                  progress: 100,
                  status: "ready",
                  gvaCompliant: payload.media!.gva_compliant,
                  gvaWarning: payload.gvaWarning ?? item.gvaWarning,
                }
              : item,
          ),
        );
        announce(`${file.name} wurde hochgeladen.`);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Upload fehlgeschlagen.";
        setItems((current) =>
          current.map((item) =>
            item.id === localId
              ? { ...item, status: "error", errorMessage: message }
              : item,
          ),
        );
        announce(`${file.name}: ${message}`);
      }
    }
  }

  async function moveItem(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= sortedItems.length) {
      return;
    }
    reorder(index, target);
    const next = [...sortedItems];
    const [moved] = next.splice(index, 1);
    if (!moved) {
      return;
    }
    next.splice(target, 0, moved);
    const normalized = next.map((item, itemIndex) => ({
      ...item,
      sortOrder: itemIndex,
    }));
    await persistOrder(normalized);
    announce(`${moved.altText} ist jetzt an Position ${target + 1}.`);
  }

  async function markPrimary(id: string) {
    setItems((current) =>
      current.map((item) => ({ ...item, isPrimary: item.id === id })),
    );
    if (!demoMode && vehicleId) {
      await fetch(`/api/media/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPrimary: true }),
      });
    }
    announce("Titelbild aktualisiert.");
  }

  async function updateCategory(id: string, categoryTag: MediaCategoryTag) {
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, categoryTag } : item)),
    );
    if (!demoMode && vehicleId) {
      await fetch(`/api/media/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ categoryTag }),
      });
    }
  }

  async function removeItem(item: MediaUploaderItem) {
    if (!demoMode && vehicleId && item.status === "ready") {
      const response = await fetch(`/api/media/${item.id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        announce("Löschen fehlgeschlagen.");
        return;
      }
    }
    if (item.previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(item.previewUrl);
    }
    setItems((current) => {
      const remaining = current
        .filter((entry) => entry.id !== item.id)
        .map((entry, index) => ({ ...entry, sortOrder: index }));
      if (remaining.length > 0 && !remaining.some((entry) => entry.isPrimary)) {
        remaining[0] = { ...remaining[0]!, isPrimary: true };
      }
      return remaining;
    });
    announce(`${item.altText} wurde entfernt.`);
  }

  return (
    <section className="space-y-4" aria-labelledby={`${inputId}-heading`}>
      <div className="space-y-2">
        <h2 id={`${inputId}-heading`} className="text-lg font-semibold">
          Fahrzeugfotos
        </h2>
        <p className="text-muted-foreground text-sm leading-6">
          JPEG, PNG, WebP oder AVIF, höchstens 15 MB. Google Vehicle Ads
          verlangen mindestens 800×600 px.
        </p>
      </div>

      <div
        id={liveId}
        className="sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {announcement}
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <div className="space-y-2">
          <Label htmlFor={`${inputId}-category`}>Standard-Kategorie</Label>
          <select
            id={`${inputId}-category`}
            className="border-input bg-card focus-visible:border-ring focus-visible:ring-ring h-11 w-full rounded-lg border px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
            value={defaultCategory}
            onChange={(event) =>
              setDefaultCategory(event.target.value as MediaCategoryTag)
            }
          >
            {MEDIA_CATEGORY_TAGS.map((tag) => (
              <option key={tag} value={tag}>
                {MEDIA_CATEGORY_LABELS[tag]}
              </option>
            ))}
          </select>
        </div>
        <Button
          type="button"
          variant="cta"
          onClick={() => fileInputRef.current?.click()}
        >
          <ImagePlus aria-hidden="true" />
          Fotos wählen
        </Button>
      </div>

      <div
        className={cn(
          "border-border bg-card rounded-xl border border-dashed p-6 text-center",
          dragActive && "border-primary bg-secondary",
        )}
        onDragEnter={(event) => {
          event.preventDefault();
          setDragActive(true);
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragActive(false);
          void handleFiles(event.dataTransfer.files);
        }}
      >
        <p className="text-sm font-medium">Dateien hierher ziehen</p>
        <p className="text-muted-foreground mt-1 text-sm">
          oder über „Fotos wählen“ mehrere Bilder gleichzeitig hochladen.
        </p>
        <input
          ref={fileInputRef}
          id={inputId}
          className="sr-only"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple
          tabIndex={-1}
          aria-hidden="true"
          onChange={(event) => {
            if (event.target.files) {
              void handleFiles(event.target.files);
              event.target.value = "";
            }
          }}
        />
      </div>

      {sortedItems.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          Noch keine Fotos vorhanden.
        </p>
      ) : (
        <ul className="space-y-3">
          {sortedItems.map((item, index) => (
            <li
              key={item.id}
              className="border-border bg-card flex flex-col gap-3 rounded-xl border p-3 sm:flex-row sm:items-center"
              draggable
              onDragStart={(event) => {
                event.dataTransfer.setData("text/plain", String(index));
              }}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                const fromIndex = Number(
                  event.dataTransfer.getData("text/plain"),
                );
                if (Number.isInteger(fromIndex)) {
                  const next = [...sortedItems];
                  const [moved] = next.splice(fromIndex, 1);
                  if (!moved) {
                    return;
                  }
                  next.splice(index, 0, moved);
                  const normalized = next.map((entry, itemIndex) => ({
                    ...entry,
                    sortOrder: itemIndex,
                  }));
                  setItems(normalized);
                  void persistOrder(normalized);
                  announce(`Reihenfolge geändert, Position ${index + 1}.`);
                }
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.previewUrl}
                alt={item.altText}
                width={160}
                height={120}
                className="bg-muted h-24 w-32 rounded-lg object-cover"
              />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-sm font-medium">{item.altText}</p>
                  {item.isPrimary ? <Badge>Titelbild</Badge> : null}
                  {item.gvaCompliant === true ? (
                    <Badge variant="secondary">GVA-tauglich</Badge>
                  ) : null}
                  {item.gvaCompliant === false ? (
                    <Badge variant="destructive">Auflösung zu gering</Badge>
                  ) : null}
                </div>
                {item.gvaWarning ? (
                  <p className="text-muted-foreground text-xs leading-5">
                    {item.gvaWarning}
                  </p>
                ) : null}
                {item.status === "uploading" || item.status === "queued" ? (
                  <div>
                    <div
                      className="bg-muted h-2 overflow-hidden rounded-full"
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={item.progress}
                      aria-label={`Upload-Fortschritt ${item.altText}`}
                    >
                      <div
                        className="bg-primary h-full"
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                    <p className="text-muted-foreground mt-1 text-xs tabular-nums">
                      {item.progress} %
                    </p>
                  </div>
                ) : null}
                {item.errorMessage ? (
                  <p className="text-destructive text-xs">
                    {item.errorMessage}
                  </p>
                ) : null}
                <div className="space-y-1">
                  <Label htmlFor={`${item.id}-category`}>Kategorie</Label>
                  <select
                    id={`${item.id}-category`}
                    className="border-input bg-card focus-visible:border-ring focus-visible:ring-ring h-11 w-full rounded-lg border px-3 text-sm outline-none focus-visible:ring-2 sm:max-w-xs"
                    value={item.categoryTag}
                    onChange={(event) =>
                      void updateCategory(
                        item.id,
                        event.target.value as MediaCategoryTag,
                      )
                    }
                  >
                    {MEDIA_CATEGORY_TAGS.map((tag) => (
                      <option key={tag} value={tag}>
                        {MEDIA_CATEGORY_LABELS[tag]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label={`${item.altText} nach oben verschieben`}
                  disabled={index === 0}
                  onClick={() => void moveItem(index, -1)}
                >
                  <ArrowUp aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label={`${item.altText} nach unten verschieben`}
                  disabled={index === sortedItems.length - 1}
                  onClick={() => void moveItem(index, 1)}
                >
                  <ArrowDown aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant={item.isPrimary ? "default" : "outline"}
                  size="icon"
                  aria-label={`${item.altText} als Titelbild markieren`}
                  onClick={() => void markPrimary(item.id)}
                >
                  <Star aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  aria-label={`${item.altText} löschen`}
                  onClick={() => void removeItem(item)}
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
