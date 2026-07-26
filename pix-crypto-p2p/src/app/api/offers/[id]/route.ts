import { NextResponse } from "next/server";
import { getStore } from "@/lib/store";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const store = getStore();
  const offer = store.getOffer(id);
  if (!offer) return NextResponse.json({ error: "Oferta não encontrada" }, { status: 404 });
  const seller = store.getUser(offer.sellerId);
  return NextResponse.json({ offer: { ...offer, sellerName: seller?.name ?? "Desconhecido" } });
}
