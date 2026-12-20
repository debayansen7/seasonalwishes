"use client";
import { setCatalog, type Card } from "@/lib/catalog";

/** Puts the live card list (from admin > Products) into lib/catalog on the client before anything renders. */
export default function CatalogProvider({ list, children }: { list: Card[] | null; children: React.ReactNode }) {
  setCatalog(list);
  return <>{children}</>;
}
