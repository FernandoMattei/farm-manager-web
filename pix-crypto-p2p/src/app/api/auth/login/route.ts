import { NextRequest, NextResponse } from "next/server";
import { getStore } from "@/lib/store";
import { setSessionUserId } from "@/lib/session";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const userId = body?.userId as string | undefined;
  if (!userId) {
    return NextResponse.json({ error: "userId é obrigatório" }, { status: 400 });
  }
  const user = getStore().getUser(userId);
  if (!user) {
    return NextResponse.json({ error: "Usuário demo inválido" }, { status: 404 });
  }
  await setSessionUserId(userId);
  return NextResponse.json({ user: { id: user.id, name: user.name, email: user.email } });
}
