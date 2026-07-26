"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Asset } from "@/lib/types";

export default function NovaOfertaPage() {
  const router = useRouter();
  const [asset, setAsset] = useState<Asset>("USDT");
  const [price, setPrice] = useState("5.40");
  const [minBRL, setMinBRL] = useState("50");
  const [maxBRL, setMaxBRL] = useState("1000");
  const [totalAmount, setTotalAmount] = useState("100");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/offers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          asset,
          pricePerUnitBRL: Number(price),
          minBRL: Number(minBRL),
          maxBRL: Number(maxBRL),
          totalAmount: Number(totalAmount),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erro ao criar oferta");
      router.push("/p2p");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado");
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Vender cripto</h1>
        <p className="mt-1 text-sm text-neutral-500">
          A quantidade informada fica travada em escrow até a ordem ser concluída, cancelada
          ou expirar.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
        <div>
          <label className="block text-sm font-medium text-neutral-700">Ativo</label>
          <select
            value={asset}
            onChange={(e) => setAsset(e.target.value as Asset)}
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          >
            <option value="USDT">USDT</option>
            <option value="BTC">BTC</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-700">Preço por unidade (BRL)</label>
          <input
            type="number"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700">Mínimo por ordem (BRL)</label>
            <input
              type="number"
              value={minBRL}
              onChange={(e) => setMinBRL(e.target.value)}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-700">Máximo por ordem (BRL)</label>
            <input
              type="number"
              value={maxBRL}
              onChange={(e) => setMaxBRL(e.target.value)}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-700">
            Quantidade total de {asset} a vender
          </label>
          <input
            type="number"
            step="any"
            value={totalAmount}
            onChange={(e) => setTotalAmount(e.target.value)}
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:opacity-50"
        >
          {submitting ? "Publicando…" : "Publicar oferta e travar em escrow"}
        </button>
      </form>
    </div>
  );
}
