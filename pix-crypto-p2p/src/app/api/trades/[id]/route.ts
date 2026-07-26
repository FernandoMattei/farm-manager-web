import { NextResponse } from "next/server";
import { getStore } from "@/lib/store";
import { getSessionUser } from "@/lib/session";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  const { id } = await params;
  const trade = getStore().getTrade(id);
  if (!trade) return NextResponse.json({ error: "Ordem não encontrada" }, { status: 404 });
  if (trade.buyerId !== user.id && trade.sellerId !== user.id) {
    return NextResponse.json({ error: "Você não participa desta ordem" }, { status: 403 });
  }

  const store = getStore();
  const seller = store.getUser(trade.sellerId);
  const buyer = store.getUser(trade.buyerId);
  return NextResponse.json({
    trade,
    currentUserId: user.id,
    sellerName: seller?.name,
    buyerName: buyer?.name,
    sellerPixKey: seller?.pixKey,
  });
}
