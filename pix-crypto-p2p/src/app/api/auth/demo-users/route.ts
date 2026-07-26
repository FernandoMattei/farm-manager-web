import { NextResponse } from "next/server";
import { getStore } from "@/lib/store";

export async function GET() {
  const users = getStore()
    .listUsers()
    .map((u) => ({ id: u.id, name: u.name, email: u.email, avatarColor: u.avatarColor }));
  return NextResponse.json({ users });
}
