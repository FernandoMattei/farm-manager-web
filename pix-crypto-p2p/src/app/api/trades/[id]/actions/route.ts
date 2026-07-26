import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/store";
import { getSessionUser } from "@/lib/session";

type Action = "mark-paid" | "confirm" | "cancel" | "dispute";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const action = body?.action as Action;
  const note = typeof body?.note === "string" ? body.note : undefined;

  const store = getStore();
  try {
    let trade;
    switch (action) {
      case "mark-paid":
        trade = store.markPaid(id, user.id);
        break;
      case "confirm":
        trade = store.confirmReceipt(id, user.id);
        break;
      case "cancel":
        trade = store.cancelTrade(id, user.id, note);
        break;
      case "dispute":
        trade = store.openDispute(id, user.id, note);
        break;
      default:
        return NextResponse.json({ error: "Ação inválida" }, { status: 400 });
    }
    return NextResponse.json({ trade });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erro ao processar ação";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
