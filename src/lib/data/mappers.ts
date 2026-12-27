import "server-only";
import { MEDIA_URL } from "@/lib/env";
import type { Dealer, Listing, Media } from "@/lib/types";

/* eslint-disable @typescript-eslint/no-explicit-any -- Rohzeilen aus Supabase werden genau hier typisiert. */

export const LISTING_SELECT = "*, media:listing_media(id, kind, object_key, thumb_key, video_id, position), dealer:dealers(id, slug, name, verification, phone, logo_url)";

export const mediaUrl = (key: string) => `${MEDIA_URL}/${key}`;

export function toMedia(rows: any[] | null): Media[] {
  return [...(rows ?? [])]
    .sort((a, b) => a.position - b.position)
    .map((m) => ({
      id: m.id, kind: m.kind,
      url: m.object_key ? mediaUrl(m.object_key) : "", thumb: m.thumb_key ? mediaUrl(m.thumb_key) : "",
      videoId: m.video_id ?? undefined,
    }));
}

export function toListing(r: any): Listing {
  return {
    id: r.id, slug: r.slug ?? r.id, status: r.status, sellerType: r.seller_type,
    dealer: r.dealer ? { id: r.dealer.id, slug: r.dealer.slug, name: r.dealer.name, verification: r.dealer.verification, phone: r.dealer.phone, logoUrl: r.dealer.logo_url } : null,
    title: r.title, category: r.category, condition: r.condition, make: r.make, model: r.model, baseVehicle: r.base_vehicle,
    firstRegistration: r.first_registration, mileageKm: r.mileage_km, powerKw: r.power_kw, gearbox: r.gearbox, fuel: r.fuel,
    emissionClass: r.emission_class, previousOwners: r.previous_owners, gvwKg: r.gvw_kg, massKg: r.mass_kg, sleeps: r.sleeps, seats: r.seats,
    lengthCm: r.length_cm, widthCm: r.width_cm, heightCm: r.height_cm, beds: r.beds ?? [], features: r.features ?? [],
    huUntil: r.hu_until, gasUntil: r.gas_until, description: r.description, price: r.price, currency: r.currency, priceEur: r.price_eur,
    negotiable: r.negotiable, vatDeductible: r.vat_deductible, postalCode: r.postal_code, city: r.city, country: r.country, lat: r.lat, lng: r.lng,
    maxImages: r.max_images, allowsVideo: r.allows_video, topUntil: r.top_until, publishedAt: r.published_at, expiresAt: r.expires_at, updatedAt: r.updated_at,
    media: toMedia(r.media),
  };
}

export function toDealer(r: any): Dealer {
  return {
    id: r.id, slug: r.slug, name: r.name, logoUrl: r.logo_url, coverUrl: r.cover_url, description: r.description, street: r.street,
    postalCode: r.postal_code, city: r.city, country: r.country, lat: r.lat, lng: r.lng, phone: r.phone, whatsapp: r.whatsapp, email: r.email,
    website: r.website, openingHours: Array.isArray(r.opening_hours) ? r.opening_hours : [], legalName: r.legal_name,
    legalRepresentative: r.legal_representative, registerEntry: r.register_entry, vatId: r.vat_id, supervisoryAuthority: r.supervisory_authority,
    verification: r.verification,
  };
}
