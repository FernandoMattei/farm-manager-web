import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/store";
import { getSessionUser } from "@/lib/session";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  const trades = getStore().listTradesForUser(user.id);
  return NextResponse.json({ trades, currentUserId: user.id });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const offerId = body?.offerId as string;
  const brlAmount = Number(body?.brlAmount);
  if (!offerId || !Number.isFinite(brlAmount) || brlAmount <= 0) {
    return NextResponse.json({ error: "Dados inválidos" }, { status: 400 });
  }

  try {
    const trade = getStore().createTrade({ offerId, buyerId: user.id, brlAmount });
    return NextResponse.json({ trade }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erro ao criar ordem";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
