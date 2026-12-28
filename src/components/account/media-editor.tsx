"use client";
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, TouchSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { arrayMove, rectSortingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, ImagePlus, Play, Trash2, Video } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { deleteMedia, reorderMedia } from "@/actions/account";
import { Button } from "@/components/ui/button";
import { isDemo } from "@/lib/env";
import type { Media } from "@/lib/types";
import { compress, uploadImage, uploadVideo } from "@/lib/upload";
import { cn } from "@/lib/utils";

const hasVideoService = Boolean(process.env.NEXT_PUBLIC_BUNNY_LIBRARY_ID);

function Tile({ media, index, onDelete, onFirst }: { media: Media; index: number; onDelete: () => void; onFirst: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: media.id });
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={cn("overflow-hidden rounded-md border bg-background", isDragging && "relative z-10 outline-3 outline-accent")}>
      <div className="relative aspect-[16/10] bg-muted">
        {media.kind === "video" ? <span className="grid h-full place-items-center bg-primary-dark text-white"><Play className="size-8 fill-current" /></span>
          /* eslint-disable-next-line @next/next/no-img-element */
          : <img src={media.thumb} alt={`Bild ${index + 1}`} className="h-full w-full object-cover" />}
        {index === 0 && <span className="absolute top-0 left-2 rounded-b-sm bg-primary px-2 py-1 text-sm font-semibold text-white">Titelbild</span>}
      </div>
      <div className="flex items-center justify-between px-1 py-1">
        <button type="button" {...attributes} {...listeners} aria-label={`Bild ${index + 1} verschieben`} className="grid size-10 cursor-grab touch-none place-items-center rounded-sm hover:bg-muted"><GripVertical className="size-5" /></button>
        {index > 0 && media.kind === "image" && <button type="button" onClick={onFirst} className="rounded-sm px-1.5 py-1.5 text-[0.95rem] font-medium underline underline-offset-4 hover:bg-muted">Als Titelbild</button>}
        <button type="button" onClick={onDelete} aria-label={`Bild ${index + 1} löschen`} className="grid size-10 place-items-center rounded-sm text-destructive hover:bg-destructive-soft"><Trash2 className="size-5" /></button>
      </div>
    </li>
  );
}

export function MediaEditor({ listingId, media, onChange, maxImages, allowsVideo, ensureSaved }: { listingId: string | null; media: Media[]; onChange: (m: Media[]) => void; maxImages: number; allowsVideo: boolean; ensureSaved: () => Promise<string | null> }) {
  const imageInput = useRef<HTMLInputElement>(null), videoInput = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 8 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const images = media.filter((m) => m.kind === "image");
  const free = maxImages - images.length;

  const order = async (next: Media[]) => {
    const before = media;
    onChange(next);
    if (!listingId) return;
    const r = await reorderMedia(listingId, next.map((m) => m.id));
    if (!r.ok) { onChange(before); toast.error(r.message); }
  };
  const onDragEnd = ({ active, over: target }: DragEndEvent) => {
    if (!target || active.id === target.id) return;
    void order(arrayMove(media, media.findIndex((m) => m.id === active.id), media.findIndex((m) => m.id === target.id)));
  };

  async function addImages(files: File[]) {
    const pick = files.filter((f) => f.type.startsWith("image/") || /\.(heic|heif)$/i.test(f.name)).slice(0, free);
    if (files.length > pick.length) toast.info(free <= 0 ? `Alle ${maxImages} Bildplätze sind belegt.` : `Es werden nur ${pick.length} Dateien übernommen. Möglich sind ${maxImages} Bilder.`);
    if (!pick.length) return;
    const id = isDemo ? null : await ensureSaved();
    if (!isDemo && !id) return;
    let current = media;
    for (const [i, file] of pick.entries()) {
      setBusy(pick.length > 1 ? `Bild ${i + 1} von ${pick.length} wird hochgeladen` : "Bild wird hochgeladen");
      try {
        let item: Media;
        if (isDemo) { const { large, thumb } = await compress(file); item = { id: crypto.randomUUID(), kind: "image", url: URL.createObjectURL(large), thumb: URL.createObjectURL(thumb) }; }
        else item = (await uploadImage(file, { listingId: id! })).media;
        current = [...current, item];
        onChange(current);
      } catch (e) { toast.error(e instanceof Error ? e.message : "Der Upload hat nicht geklappt."); }
    }
    setBusy(null);
  }
  async function addVideo(file: File | undefined) {
    if (!file) return;
    if (file.size > 1024 ** 3) { toast.error("Das Video ist größer als 1 GB. Bitte kürze es oder wähle eine kleinere Auflösung."); return; }
    const id = await ensureSaved();
    if (!id) return;
    try { onChange([...media, await uploadVideo(file, id, (p) => setBusy(`Video wird hochgeladen, ${p} %`))]); toast.success("Video hochgeladen. Es ist in wenigen Minuten abspielbar."); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Der Upload hat nicht geklappt."); }
    setBusy(null);
  }
  const remove = async (m: Media) => {
    if (listingId) { const r = await deleteMedia(listingId, m.id); if (!r.ok) { toast.error(r.message); return; } }
    onChange(media.filter((x) => x.id !== m.id));
  };

  return (
    <div>
      <div
        onDragOver={(e) => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setOver(true); } }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); void addImages([...e.dataTransfer.files]); }}
        className={cn("grid justify-items-center gap-2 rounded-lg border-2 border-dashed border-input px-4 py-8 text-center", over && "border-primary bg-muted")}
      >
        <ImagePlus aria-hidden className="size-9 text-muted-foreground" />
        <Button onClick={() => imageInput.current?.click()} disabled={Boolean(busy) || free <= 0}>Bilder auswählen</Button>
        <p className="text-muted-foreground">oder hierher ziehen</p>
        <p className="nums text-[0.95rem] text-muted-foreground">{images.length} von {maxImages} Bildern. Wir verkleinern sie automatisch.</p>
        <input ref={imageInput} type="file" accept="image/*,.heic,.heif" multiple hidden onChange={(e) => { void addImages([...(e.target.files ?? [])]); e.target.value = ""; }} />
      </div>
      <p role="status" className="min-h-7 pt-2 font-medium">{busy}</p>
      {media.length > 0 && (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={media.map((m) => m.id)} strategy={rectSortingStrategy}>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">{media.map((m, i) => <Tile key={m.id} media={m} index={i} onDelete={() => void remove(m)} onFirst={() => void order([m, ...media.filter((x) => x.id !== m.id)])} />)}</ul>
          </SortableContext>
        </DndContext>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-3 border-t pt-4">
        <Video aria-hidden className="size-5 text-muted-foreground" />
        {!hasVideoService ? <p className="text-muted-foreground">Videos sind bald möglich.</p> : !allowsVideo ? <p className="text-muted-foreground">Ein Rundgang-Video gehört zum Extra „Mehr Bilder und Video“.</p> : (
          <><Button variant="outline" onClick={() => videoInput.current?.click()} disabled={Boolean(busy) || media.some((m) => m.kind === "video")}>Rundgang-Video hochladen</Button>
          <input ref={videoInput} type="file" accept="video/*" hidden onChange={(e) => { void addVideo(e.target.files?.[0]); e.target.value = ""; }} /></>
        )}
      </div>
    </div>
  );
}
