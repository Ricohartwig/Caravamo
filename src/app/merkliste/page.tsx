import type { Metadata } from "next";
import { FavoritesList } from "@/components/market/favorites-list";
export const metadata: Metadata = { title: "Merkliste", robots: { index: false } };
export default function Page() { return <div className="container-page py-8 lg:py-12"><h1 className="text-4xl">Merkliste</h1><FavoritesList /></div>; }
