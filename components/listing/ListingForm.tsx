"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch, type FieldErrors, type UseFormRegister } from "react-hook-form";
import { createListing, updateListing } from "@/actions/listings";
import { bodyOptions, isFieldVisible, listingSections, type ListingField } from "@/lib/listing-sections";
import { listingDefaults, listingFormSchema, type ListingFormInput, type ListingOutput } from "@/lib/listing-schema";
import {
  evaluateListingQuality,
  PUBLISH_SCORE_THRESHOLD,
  type ListingQualityLocation,
} from "@/lib/listing-quality";
import { ImageUpload, type UploadedImage } from "@/components/listing/ImageUpload";
import { ListingQualityPanel } from "@/components/listing/ListingQualityPanel";

const fieldClassName =
  "mt-1.5 w-full rounded-xl border border-line bg-foam px-3 py-3 text-base text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine";

type ListingFormProps = {
  listingId?: string;
  initialValues?: ListingFormInput;
  initialImages?: UploadedImage[];
  requiresPayment?: boolean;
  location?: ListingQualityLocation | null;
};

export function ListingForm({
  listingId,
  initialValues,
  initialImages = [],
  requiresPayment = !listingId,
  location = null,
}: ListingFormProps) {
  const [images, setImages] = useState<UploadedImage[]>(initialImages);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [showSoftWarning, setShowSoftWarning] = useState(false);
  const formTopRef = useRef<HTMLDivElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const softWarningAckRef = useRef(false);
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    control,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<ListingFormInput, unknown, ListingOutput>({
    resolver: zodResolver(listingFormSchema),
    defaultValues: initialValues ?? listingDefaults,
  });
  const watchedValues = useWatch({ control });
  const category = useWatch({ control, name: "category" });
  const grossWeight = useWatch({ control, name: "gross_weight_kg" });
  const curbWeight = useWatch({ control, name: "curb_weight_kg" });
  const sections = listingSections(category);
  const payload = payloadKg(grossWeight, curbWeight);
  const quality = evaluateListingQuality({
    values: watchedValues ?? getValues(),
    imageCount: images.length,
    location,
  });

  useEffect(() => {
    softWarningAckRef.current = false;
    setShowSoftWarning(false);
  }, [quality.score, images.length]);

  async function onSubmit(values: ListingOutput) {
    setFormError(null);
    const currentQuality = evaluateListingQuality({
      values,
      imageCount: images.length,
      location,
    });

    if (requiresPayment && currentQuality.score < PUBLISH_SCORE_THRESHOLD && !softWarningAckRef.current) {
      setShowSoftWarning(true);
      formTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    const payload = {
      ...values,
      images: images.map((image) => ({ path: image.path })),
    };
    const result = listingId ? await updateListing(listingId, payload) : await createListing(payload);
    if (result?.error) {
      setFormError(result.error);
    }
  }

  function acknowledgeSoftWarning(andSubmit: boolean) {
    softWarningAckRef.current = true;
    setShowSoftWarning(false);
    if (andSubmit) {
      formRef.current?.requestSubmit();
    }
  }

  function focusField(focus: string) {
    if (focus === "images") {
      document.getElementById("listing-images")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    if (focus === "location") {
      return;
    }

    try {
      setFocus(focus as keyof ListingFormInput);
      document.getElementById(focus)?.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch {
      document.getElementById(focus)?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  return (
    <div ref={formTopRef} className="mt-8 lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-8">
      <form
        ref={formRef}
        className="space-y-6"
        noValidate
        onSubmit={(event) => {
          void handleSubmit(onSubmit, () => {
            setFormError("Bitte prüfe die markierten Angaben.");
          })(event);
        }}
      >
        <div className="lg:hidden">
          <ListingQualityPanel
            quality={quality}
            publishBlockedSoft={showSoftWarning}
            onDismissWarning={() => acknowledgeSoftWarning(true)}
            onFocusField={focusField}
            compact
          />
        </div>

        <p className="text-sm leading-6 text-muted">
          Wähle zuerst die Fahrzeugart. Motor und Abgasnorm erscheinen nur beim Wohnmobil, der Mover bei Wohnwagen und
          Zeltanhängern. Rechts siehst du live, wie stark dein Inserat bei Käufern ankommt.
        </p>
        {sections.map((section) => (
          <fieldset key={section.id} className="rounded-2xl border border-line bg-card p-4 sm:p-5">
            <legend className="px-1 text-base font-semibold">{section.title}</legend>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {section.fields.map((field) => (
                <Field
                  key={field.name}
                  field={field}
                  category={category}
                  register={register}
                  error={messageFor(errors, field.name)}
                  onCategoryChange={() => setValue("body_type", "")}
                />
              ))}
            </div>
            {section.id === "masse" && payload !== null ? (
              <p className="mt-4 text-sm font-medium text-pine">Zuladung: {payload} kg</p>
            ) : null}
          </fieldset>
        ))}
        <div id="listing-images">
          <ImageUpload images={images} onChange={setImages} onPendingChange={setUploading} />
        </div>
        {formError ? (
          <p role="alert" className="text-sm text-copper-dark">
            {formError}
          </p>
        ) : null}
        {showSoftWarning && quality.publishWarning ? (
          <div className="rounded-2xl border border-copper/40 bg-[color-mix(in_srgb,var(--copper)_10%,white)] p-4" role="status">
            <p className="text-sm font-semibold text-copper-dark">Qualitäts-Hinweis vor dem Speichern</p>
            <p className="mt-1 text-sm leading-6 text-ink">{quality.publishWarning}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => acknowledgeSoftWarning(true)}
                className="inline-flex h-11 items-center justify-center rounded-xl bg-copper-dark px-4 text-sm font-semibold text-foam hover:bg-copper"
              >
                Trotzdem speichern
              </button>
              <button
                type="button"
                onClick={() => focusField(quality.items.find((entry) => entry.status !== "done")?.focus ?? "images")}
                className="inline-flex h-11 items-center justify-center rounded-xl border border-line bg-foam px-4 text-sm font-semibold hover:bg-sand"
              >
                Offenen Punkt ansehen
              </button>
            </div>
          </div>
        ) : null}
        <button
          type="submit"
          disabled={isSubmitting || uploading}
          className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-copper-dark px-5 text-sm font-semibold text-foam hover:bg-copper disabled:opacity-70 sm:w-auto"
        >
          {isSubmitting ? "Bitte warten" : submitLabel(Boolean(listingId), requiresPayment)}
        </button>
      </form>

      <div className="sticky top-24 hidden lg:block">
        <ListingQualityPanel
          quality={quality}
          publishBlockedSoft={showSoftWarning}
          onDismissWarning={() => acknowledgeSoftWarning(true)}
          onFocusField={focusField}
        />
      </div>
    </div>
  );
}

function Field({
  field,
  category,
  register,
  error,
  onCategoryChange,
}: {
  field: ListingField;
  category: string;
  register: UseFormRegister<ListingFormInput>;
  error: string | null;
  onCategoryChange: () => void;
}) {
  if (!isFieldVisible(field, category)) {
    return null;
  }

  const errorId = error ? `${field.name}-error` : undefined;
  const label = field.unit ? `${field.label} (${field.unit})` : field.label;

  if (field.kind === "checks") {
    return (
      <div className="sm:col-span-2">
        <fieldset>
          <legend className="text-sm font-medium">{label}</legend>
          {field.options ? (
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {field.options.map((option) => (
                <label key={option} className="flex items-start gap-3 rounded-xl border border-line bg-foam px-3 py-3 text-sm">
                  <input type="checkbox" value={option} className="mt-1 size-4" {...register(field.name)} />
                  {option}
                </label>
              ))}
            </div>
          ) : null}
        </fieldset>
        {error ? (
          <p id={errorId} className="mt-1 text-sm text-copper-dark">
            {error}
          </p>
        ) : null}
      </div>
    );
  }

  const registration = register(field.name);
  const wide = field.kind === "textarea" || field.kind === "checkbox";

  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      {field.kind === "checkbox" ? (
        <label className="flex items-start gap-3 text-sm font-medium" htmlFor={field.name}>
          <input
            id={field.name}
            type="checkbox"
            className="mt-1 size-4"
            aria-invalid={error ? true : undefined}
            aria-describedby={errorId}
            {...registration}
          />
          {label}
        </label>
      ) : (
        <label className="block text-sm font-medium" htmlFor={field.name}>
          {label}
          {field.kind === "textarea" ? (
            <textarea
              id={field.name}
              rows={5}
              className={fieldClassName}
              aria-invalid={error ? true : undefined}
              aria-describedby={errorId}
              {...registration}
            />
          ) : null}
          {field.kind === "text" || field.kind === "number" || field.kind === "date" ? (
            <input
              id={field.name}
              type={field.kind === "date" ? "date" : "text"}
              inputMode={field.kind === "number" ? "numeric" : undefined}
              className={fieldClassName}
              aria-invalid={error ? true : undefined}
              aria-describedby={errorId}
              {...registration}
            />
          ) : null}
          {field.kind === "select" || field.kind === "body" ? (
            <SelectField
              field={field}
              category={category}
              registration={registration}
              error={error}
              errorId={errorId}
              onCategoryChange={onCategoryChange}
            />
          ) : null}
        </label>
      )}
      {error ? (
        <p id={errorId} className="mt-1 text-sm text-copper-dark">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function SelectField({
  field,
  category,
  registration,
  error,
  errorId,
  onCategoryChange,
}: {
  field: ListingField;
  category: string;
  registration: ReturnType<UseFormRegister<ListingFormInput>>;
  error: string | null;
  errorId: string | undefined;
  onCategoryChange: () => void;
}) {
  const options = field.kind === "body" ? bodyOptions(category) : (field.options ?? []);
  const allowEmpty = field.name !== "price_tax";

  return (
    <select
      id={field.name}
      className={fieldClassName}
      aria-invalid={error ? true : undefined}
      aria-describedby={errorId}
      {...registration}
      onChange={(event: ChangeEvent<HTMLSelectElement>) => {
        void registration.onChange(event);
        if (field.name === "category") {
          onCategoryChange();
        }
      }}
    >
      {allowEmpty ? <option value="">Bitte wählen</option> : null}
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}

function messageFor(errors: FieldErrors<ListingFormInput>, name: keyof ListingFormInput): string | null {
  const error = errors[name];
  if (error && "message" in error && typeof error.message === "string") {
    return error.message;
  }

  return null;
}

function submitLabel(editing: boolean, requiresPayment: boolean): string {
  if (!requiresPayment) {
    return "Änderungen speichern";
  }

  return editing ? "Speichern und bezahlen" : "Weiter zur Zahlung";
}

function payloadKg(gross: string, curb: string): number | null {
  if (!/^\d+$/.test(gross) || !/^\d+$/.test(curb)) {
    return null;
  }

  const payload = Number(gross) - Number(curb);
  if (payload < 0) {
    return null;
  }

  return payload;
}
