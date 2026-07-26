"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatAsset, formatBRL } from "@/lib/format";
import type { Asset } from "@/lib/types";

interface OfferDTO {
  id: string;
  sellerId: string;
  sellerName: string;
  asset: Asset;
  pricePerUnitBRL: number;
  minBRL: number;
  maxBRL: number;
  remainingAmount: number;
}

export default function P2PBoardPage() {
  const router = useRouter();
  const [offers, setOffers] = useState<OfferDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [amount, setAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadOffers = useCallback(() => {
    fetch("/api/offers")
      .then((res) => res.json())
      .then((data) => setOffers(data.offers ?? []))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadOffers();
  }, [loadOffers]);

  function toggleExpand(offer: OfferDTO) {
    setError(null);
    setAmount(offer.minBRL.toString());
    setExpandedId(expandedId === offer.id ? null : offer.id);
  }

  async function handleBuy(offer: OfferDTO) {
    setSubmitting(true);
    setError(null);
    try {
      const brlAmount = Number(amount);
      const res = await fetch("/api/trades", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ offerId: offer.id, brlAmount }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erro ao criar ordem");
      router.push(`/p2p/ordens/${data.trade.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado");
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Mural P2P</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Escolha uma oferta, pague via PIX e receba a cripto liberada do escrow.
          </p>
        </div>
        <Link
          href="/p2p/nova"
          className="rounded-xl border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100"
        >
          Vender cripto
        </Link>
      </div>

      {loading ? (
        <p className="text-sm text-neutral-400">Carregando ofertas…</p>
      ) : offers.length === 0 ? (
        <p className="text-sm text-neutral-400">Nenhuma oferta ativa no momento.</p>
      ) : (
        <div className="space-y-3">
          {offers.map((offer) => (
            <div key={offer.id} className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-neutral-500">
                    Vendedor <span className="font-medium text-neutral-700">{offer.sellerName}</span>
                  </p>
                  <p className="mt-1 text-lg font-semibold">
                    {offer.asset} a {formatBRL(offer.pricePerUnitBRL)}
                  </p>
                  <p className="text-xs text-neutral-400">
                    Disponível: {formatAsset(offer.remainingAmount, offer.asset)} · Limites{" "}
                    {formatBRL(offer.minBRL)} – {formatBRL(offer.maxBRL)}
                  </p>
                </div>
                <button
                  onClick={() => toggleExpand(offer)}
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
                >
                  {expandedId === offer.id ? "Fechar" : "Comprar"}
                </button>
              </div>

              {expandedId === offer.id && (
                <div className="mt-4 border-t border-neutral-100 pt-4">
                  <label className="block text-xs font-medium text-neutral-500">
                    Quanto você quer depositar via PIX (BRL)
                  </label>
                  <div className="mt-1 flex flex-wrap items-center gap-3">
                    <input
                      type="number"
                      min={offer.minBRL}
                      max={offer.maxBRL}
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-40 rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                    />
                    <span className="text-sm text-neutral-500">
                      ≈ {formatAsset(Number(amount || 0) / offer.pricePerUnitBRL, offer.asset)}
                    </span>
                    <button
                      onClick={() => handleBuy(offer)}
                      disabled={submitting}
                      className="ml-auto rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:opacity-50"
                    >
                      {submitting ? "Criando ordem…" : "Confirmar e gerar PIX"}
                    </button>
                  </div>
                  {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
