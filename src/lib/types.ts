import type { Bed, Category, Condition, Country, Currency, Feature, Fuel, Gearbox } from "./vehicle";
import type { Interval, PlanId } from "@/config/plans";

export type ListingStatus = "draft" | "active" | "paused" | "expired" | "sold";
export type SellerType = "private" | "dealer";

export type Media = { id: string; kind: "image" | "video"; url: string; thumb: string; videoId?: string };

export type OpeningHours = { day: string; hours: string }[];

export type Dealer = {
  id: string;
  slug: string;
  name: string;
  logoUrl: string | null;
  coverUrl: string | null;
  description: string;
  street: string;
  postalCode: string;
  city: string;
  country: Country;
  lat: number | null;
  lng: number | null;
  phone: string;
  whatsapp: string;
  email: string;
  website: string;
  openingHours: OpeningHours;
  legalName: string;
  legalRepresentative: string;
  registerEntry: string;
  vatId: string;
  supervisoryAuthority: string;
  verification: "unverified" | "pending" | "verified";
};

export type Listing = {
  id: string;
  slug: string;
  status: ListingStatus;
  sellerType: SellerType;
  dealer: Pick<Dealer, "id" | "slug" | "name" | "verification" | "phone" | "logoUrl"> | null;
  title: string;
  category: Category | null;
  condition: Condition;
  make: string;
  model: string;
  baseVehicle: string;
  firstRegistration: string | null; // YYYY-MM-DD
  mileageKm: number | null;
  powerKw: number | null;
  gearbox: Gearbox | null;
  fuel: Fuel | null;
  emissionClass: string;
  previousOwners: number | null;
  gvwKg: number | null;
  massKg: number | null;
  sleeps: number | null;
  seats: number | null;
  lengthCm: number | null;
  widthCm: number | null;
  heightCm: number | null;
  beds: Bed[];
  features: Feature[];
  huUntil: string | null;
  gasUntil: string | null;
  description: string;
  price: number | null;
  currency: Currency;
  priceEur: number | null;
  negotiable: boolean;
  vatDeductible: boolean;
  postalCode: string;
  city: string;
  country: Country;
  lat: number | null;
  lng: number | null;
  maxImages: number;
  allowsVideo: boolean;
  topUntil: string | null;
  publishedAt: string | null;
  expiresAt: string | null;
  updatedAt: string;
  media: Media[];
  distanceKm?: number | null;
};

export type Inquiry = {
  id: string;
  listing: { slug: string; title: string } | null;
  senderName: string;
  senderEmail: string;
  senderPhone: string;
  message: string;
  status: "new" | "read" | "answered" | "archived";
  createdAt: string;
};

export type Subscription = { plan: PlanId; status: string; interval: Interval; currentPeriodEnd: string | null; cancelAtPeriodEnd: boolean };

export type Account = {
  id: string;
  email: string;
  name: string;
  phone: string;
  role: "private" | "dealer" | "admin";
  dealer: Dealer | null;
  subscription: Subscription | null;
  hasBillingProfile: boolean;
};
