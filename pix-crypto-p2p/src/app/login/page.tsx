"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface DemoUser {
  id: string;
  name: string;
  email: string;
  avatarColor: string;
}

export default function LoginPage() {
  const router = useRouter();
  const [users, setUsers] = useState<DemoUser[]>([]);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/demo-users")
      .then((res) => res.json())
      .then((data) => setUsers(data.users ?? []))
      .catch(() => setError("Não foi possível carregar os usuários demo."));
  }, []);

  async function handleLogin(userId: string) {
    setLoadingId(userId);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Falha ao entrar");
      }
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado");
      setLoadingId(null);
    }
  }

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-xl font-bold text-white">
            ₿
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">PixCripto P2P</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Deposite via PIX e receba cripto em uma operação P2P com escrow.
          </p>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
          <p className="mb-4 text-sm font-medium text-neutral-700">
            Protótipo — escolha um usuário demo para entrar:
          </p>
          <div className="space-y-2">
            {users.map((u) => (
              <button
                key={u.id}
                onClick={() => handleLogin(u.id)}
                disabled={loadingId !== null}
                className="flex w-full items-center gap-3 rounded-xl border border-neutral-200 px-4 py-3 text-left transition hover:border-emerald-400 hover:bg-emerald-50 disabled:opacity-50"
              >
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
                  style={{ backgroundColor: u.avatarColor }}
                >
                  {u.name.charAt(0)}
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-medium">{u.name}</span>
                  <span className="block text-xs text-neutral-500">{u.email}</span>
                </span>
                {loadingId === u.id && (
                  <span className="text-xs text-neutral-400">Entrando…</span>
                )}
              </button>
            ))}
            {users.length === 0 && !error && (
              <p className="text-sm text-neutral-400">Carregando usuários…</p>
            )}
          </div>
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        </div>

        <p className="mt-6 text-center text-xs text-neutral-400">
          Ambiente de demonstração. Nenhum valor real é movimentado — não há
          integração com banco ou exchange.
        </p>
      </div>
    </div>
  );
}
