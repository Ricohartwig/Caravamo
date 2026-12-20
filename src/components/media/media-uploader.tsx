"use client";

import { useId, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Star, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { MEDIA_CATEGORY_TAGS, type MediaCategoryTag } from "@/lib/media-keys";

export type MediaUploaderItem = {
  id: string;
  categoryTag: MediaCategoryTag;
  sortOrder: number;
  isPrimary: boolean;
  gvaCompliant: boolean;
  altText: string;
  previewUrl?: string | null;
  progress?: number;
  status?: "idle" | "uploading" | "done" | "error";
  error?: string;
};

type MediaUploaderProps = {
  vehicleId?: string;
  initialItems?: MediaUploaderItem[];
  demo?: boolean;
};

const CATEGORY_LABELS: Record<MediaCategoryTag, string> = {
  exterior: "Außen",
  interior: "Innen",
  cab: "Fahrerhaus",
  bath_kitchen: "Bad / Küche",
  rear_garage: "Heckgarage",
  floorplan: "Grundriss",
  defects_details: "Mängel / Details",
};

function moveItem<T>(items: T[], from: number, to: number): T[] {
  if (to < 0 || to >= items.length) {
    return items;
  }
  const next = [...items];
  const [removed] = next.splice(from, 1);
  next.splice(to, 0, removed);
  return next.map((item, index) => ({ ...item, sortOrder: index }));
}

export function MediaUploader({
  vehicleId,
  initialItems = [],
  demo = false,
}: MediaUploaderProps) {
  const inputId = useId();
  const liveId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [categoryTag, setCategoryTag] = useState<MediaCategoryTag>("exterior");
  const [items, setItems] = useState<MediaUploaderItem[]>(initialItems);
  const [liveMessage, setLiveMessage] = useState("Bereit für den Upload.");
  const [dragOver, setDragOver] = useState(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const sortedItems = useMemo(
    () => [...items].sort((a, b) => a.sortOrder - b.sortOrder),
    [items],
  );

  async function persistOrder(next: MediaUploaderItem[]) {
    if (demo || !vehicleId) {
      return;
    }
    await Promise.all(
      next.map((item, index) =>
        fetch(`/api/media/${item.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sortOrder: index }),
        }),
      ),
    );
  }

  async function uploadFiles(fileList: FileList | File[]) {
    const files = Array.from(fileList);
    if (files.length === 0) {
      return;
    }

    for (const file of files) {
      const tempId = `local-${crypto.randomUUID()}`;
      const previewUrl = URL.createObjectURL(file);
      setItems((current) => [
        ...current,
        {
          id: tempId,
          categoryTag,
          sortOrder: current.length,
          isPrimary: current.length === 0,
          gvaCompliant: false,
          altText: file.name,
          previewUrl,
          progress: 0,
          status: "uploading",
        },
      ]);
      setLiveMessage(`${file.name} wird hochgeladen.`);

      if (demo || !vehicleId) {
        setItems((current) =>
          current.map((item) =>
            item.id === tempId
              ? {
                  ...item,
                  progress: 100,
                  status: "done",
                  gvaCompliant: true,
                }
              : item,
          ),
        );
        setLiveMessage(
          `${file.name} ist in der Vorschau. Der echte Upload braucht Anmeldung, Fahrzeug-ID und R2.`,
        );
        continue;
      }

      try {
        const result = await uploadWithProgress(
          file,
          vehicleId,
          categoryTag,
          (progress) => {
            setItems((current) =>
              current.map((item) =>
                item.id === tempId ? { ...item, progress } : item,
              ),
            );
          },
        );
        setItems((current) =>
          current.map((item) =>
            item.id === tempId
              ? {
                  id: result.media.id,
                  categoryTag: (result.media.category_tag ??
                    categoryTag) as MediaCategoryTag,
                  sortOrder: result.media.sort_order,
                  isPrimary: result.media.is_primary,
                  gvaCompliant: result.media.gva_compliant,
                  altText: result.media.alt_text ?? file.name,
                  previewUrl: result.urls?.card ?? previewUrl,
                  progress: 100,
                  status: "done",
                }
              : item,
          ),
        );
        setLiveMessage(
          result.gvaWarning
            ? `${file.name} gespeichert. ${result.gvaWarning}`
            : `${file.name} gespeichert und GVA-tauglich.`,
        );
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Upload fehlgeschlagen.";
        setItems((current) =>
          current.map((item) =>
            item.id === tempId
              ? { ...item, status: "error", error: message, progress: 0 }
              : item,
          ),
        );
        setLiveMessage(`${file.name}: ${message}`);
      }
    }
  }

  return (
    <div className="space-y-6">
      <div
        className={`rounded-xl border-2 border-dashed p-6 ${
          dragOver ? "border-primary bg-forest-50" : "border-border bg-card"
        }`}
        onDragOver={(event) => {
          event.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragOver(false);
          void uploadFiles(event.dataTransfer.files);
        }}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <Label htmlFor={`${inputId}-category`}>
              Kategorie für neue Fotos
            </Label>
            <select
              id={`${inputId}-category`}
              className="border-input bg-background h-11 w-full rounded-lg border px-3 text-sm"
              value={categoryTag}
              onChange={(event) =>
                setCategoryTag(event.target.value as MediaCategoryTag)
              }
            >
              {MEDIA_CATEGORY_TAGS.map((tag) => (
                <option key={tag} value={tag}>
                  {CATEGORY_LABELS[tag]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <input
              ref={fileInputRef}
              id={inputId}
              className="sr-only"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              multiple
              onChange={(event) => {
                if (event.target.files) {
                  void uploadFiles(event.target.files);
                  event.target.value = "";
                }
              }}
            />
            <Button type="button" onClick={() => fileInputRef.current?.click()}>
              <ImagePlus aria-hidden="true" />
              Fotos auswählen
            </Button>
          </div>
        </div>
        <p className="text-muted-foreground mt-4 text-sm">
          JPEG, PNG, WebP oder AVIF, höchstens 15 MB. Dateien hierher ziehen
          oder über die Schaltfläche wählen.
        </p>
      </div>

      <p id={liveId} className="sr-only" aria-live="polite">
        {liveMessage}
      </p>
      <p className="text-muted-foreground text-sm" aria-hidden="true">
        {liveMessage}
      </p>

      <ul className="space-y-3" aria-label="Fahrzeugfotos">
        {sortedItems.map((item, index) => (
          <li
            key={item.id}
            draggable
            onDragStart={() => setDraggingId(item.id)}
            onDragOver={(event) => event.preventDefault()}
            onDrop={() => {
              if (!draggingId) {
                return;
              }
              const from = sortedItems.findIndex(
                (entry) => entry.id === draggingId,
              );
              const next = moveItem(sortedItems, from, index);
              setItems(next);
              setDraggingId(null);
              void persistOrder(next);
              setLiveMessage("Reihenfolge aktualisiert.");
            }}
            className="border-border bg-card flex flex-col gap-3 rounded-xl border p-3 sm:flex-row sm:items-center"
          >
            <div className="bg-muted h-20 w-28 overflow-hidden rounded-lg">
              {item.previewUrl ? (
                // Lokale Vorschau oder bereits voroptimierte R2-Variante.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.previewUrl}
                  alt={item.altText || "Fahrzeugfoto"}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="text-muted-foreground flex h-full items-center justify-center text-xs">
                  Keine Vorschau
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium">
                  {CATEGORY_LABELS[item.categoryTag]}
                </span>
                {item.isPrimary ? (
                  <Badge>
                    <Star aria-hidden="true" />
                    Titelbild
                  </Badge>
                ) : null}
                <Badge variant={item.gvaCompliant ? "default" : "destructive"}>
                  {item.gvaCompliant ? "GVA-tauglich" : "Auflösung zu gering"}
                </Badge>
              </div>
              <label className="block text-sm">
                <span className="sr-only">Kategorie für {item.altText}</span>
                <select
                  className="border-input bg-background h-9 rounded-lg border px-2 text-sm"
                  value={item.categoryTag}
                  onChange={(event) => {
                    const nextTag = event.target.value as MediaCategoryTag;
                    setItems((current) =>
                      current.map((entry) =>
                        entry.id === item.id
                          ? { ...entry, categoryTag: nextTag }
                          : entry,
                      ),
                    );
                    if (!demo && vehicleId && !item.id.startsWith("local-")) {
                      void fetch(`/api/media/${item.id}`, {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ categoryTag: nextTag }),
                      });
                    }
                  }}
                >
                  {MEDIA_CATEGORY_TAGS.map((tag) => (
                    <option key={tag} value={tag}>
                      {CATEGORY_LABELS[tag]}
                    </option>
                  ))}
                </select>
              </label>
              {item.status === "uploading" ? (
                <div
                  className="bg-muted h-2 overflow-hidden rounded-full"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={item.progress ?? 0}
                  aria-label={`Upload ${item.altText}`}
                >
                  <div
                    className="bg-primary h-full"
                    style={{ width: `${item.progress ?? 0}%` }}
                  />
                </div>
              ) : null}
              {item.error ? (
                <p className="text-destructive text-sm">{item.error}</p>
              ) : null}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={`${item.altText} nach oben verschieben`}
                disabled={index === 0}
                onClick={() => {
                  const next = moveItem(sortedItems, index, index - 1);
                  setItems(next);
                  void persistOrder(next);
                  setLiveMessage("Foto nach oben verschoben.");
                }}
              >
                <ArrowUp />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={`${item.altText} nach unten verschieben`}
                disabled={index === sortedItems.length - 1}
                onClick={() => {
                  const next = moveItem(sortedItems, index, index + 1);
                  setItems(next);
                  void persistOrder(next);
                  setLiveMessage("Foto nach unten verschoben.");
                }}
              >
                <ArrowDown />
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setItems((current) =>
                    current.map((entry) => ({
                      ...entry,
                      isPrimary: entry.id === item.id,
                    })),
                  );
                  if (!demo && vehicleId && !item.id.startsWith("local-")) {
                    void fetch(`/api/media/${item.id}`, {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ isPrimary: true }),
                    });
                  }
                  setLiveMessage(`${item.altText} ist jetzt Titelbild.`);
                }}
              >
                Titelbild
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="icon"
                aria-label={`${item.altText} löschen`}
                onClick={() => {
                  setItems((current) =>
                    current.filter((entry) => entry.id !== item.id),
                  );
                  if (!demo && vehicleId && !item.id.startsWith("local-")) {
                    void fetch(`/api/media/${item.id}`, { method: "DELETE" });
                  }
                  setLiveMessage(`${item.altText} entfernt.`);
                }}
              >
                <Trash2 />
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function uploadWithProgress(
  file: File,
  vehicleId: string,
  categoryTag: MediaCategoryTag,
  onProgress: (value: number) => void,
): Promise<{
  media: {
    id: string;
    category_tag: string | null;
    sort_order: number;
    is_primary: boolean;
    gva_compliant: boolean;
    alt_text: string | null;
  };
  gvaWarning: string | null;
  urls: { card: string } | null;
}> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/media/upload");
    xhr.responseType = "json";
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(xhr.response);
        return;
      }
      reject(
        new Error(
          xhr.response?.error ?? `Upload fehlgeschlagen (${xhr.status}).`,
        ),
      );
    };
    xhr.onerror = () => reject(new Error("Netzwerkfehler beim Upload."));
    const formData = new FormData();
    formData.set("file", file);
    formData.set("vehicleId", vehicleId);
    formData.set("categoryTag", categoryTag);
    formData.set("altText", file.name);
    xhr.send(formData);
  });
}
