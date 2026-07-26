import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/store";
import { getSessionUser } from "@/lib/session";
import type { Asset } from "@/lib/types";

export async function GET() {
  const store = getStore();
  const offers = store.listOffers("ATIVA").map((o) => {
    const seller = store.getUser(o.sellerId);
    return { ...o, sellerName: seller?.name ?? "Desconhecido" };
  });
  return NextResponse.json({ offers });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const asset = body?.asset as Asset;
  const pricePerUnitBRL = Number(body?.pricePerUnitBRL);
  const minBRL = Number(body?.minBRL);
  const maxBRL = Number(body?.maxBRL);
  const totalAmount = Number(body?.totalAmount);

  if (!["USDT", "BTC"].includes(asset)) {
    return NextResponse.json({ error: "Ativo inválido" }, { status: 400 });
  }
  if ([pricePerUnitBRL, minBRL, maxBRL, totalAmount].some((n) => !Number.isFinite(n) || n <= 0)) {
    return NextResponse.json({ error: "Valores numéricos inválidos" }, { status: 400 });
  }
  if (minBRL > maxBRL) {
    return NextResponse.json({ error: "Valor mínimo maior que o máximo" }, { status: 400 });
  }

  try {
    const offer = getStore().createOffer({
      sellerId: user.id,
      asset,
      pricePerUnitBRL,
      minBRL,
      maxBRL,
      totalAmount,
    });
    return NextResponse.json({ offer }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erro ao criar oferta";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
