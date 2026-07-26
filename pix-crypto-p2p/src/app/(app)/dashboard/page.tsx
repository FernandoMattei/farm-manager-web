import Link from "next/link";
import { getSessionUser } from "@/lib/session";
import { getStore } from "@/lib/store";
import { formatAsset, formatBRL, formatDateTime } from "@/lib/format";
import StatusBadge from "@/components/StatusBadge";
import type { Asset } from "@/lib/types";

export default async function DashboardPage() {
  const user = (await getSessionUser())!;
  const store = getStore();
  const trades = store.listTradesForUser(user.id).slice(0, 5);
  const openOffers = store.listOffers("ATIVA").filter((o) => o.sellerId === user.id);

  const assets: Asset[] = ["USDT", "BTC"];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Olá, {user.name.split(" ")[0]}</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Resumo da sua carteira e das suas operações P2P.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {assets.map((asset) => {
          const balance = user.wallet[asset];
          return (
            <div key={asset} className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
              <p className="text-sm font-medium text-neutral-500">{asset}</p>
              <p className="mt-1 text-2xl font-semibold">{formatAsset(balance.available, asset)}</p>
              {balance.locked > 0 && (
                <p className="mt-1 text-xs text-amber-600">
                  {formatAsset(balance.locked, asset)} em escrow (ofertas ativas)
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/p2p"
          className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
        >
          Comprar cripto com PIX
        </Link>
        <Link
          href="/p2p/nova"
          className="rounded-xl border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100"
        >
          Vender cripto (criar oferta)
        </Link>
      </div>

      {openOffers.length > 0 && (
        <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold text-neutral-700">Suas ofertas ativas</h2>
          <ul className="divide-y divide-neutral-100">
            {openOffers.map((o) => (
              <li key={o.id} className="flex items-center justify-between py-2 text-sm">
                <span>
                  Vendendo {formatAsset(o.remainingAmount, o.asset)} a {formatBRL(o.pricePerUnitBRL)}
                </span>
                <span className="text-neutral-400">
                  limites {formatBRL(o.minBRL)}–{formatBRL(o.maxBRL)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-neutral-700">Ordens recentes</h2>
          <Link href="/p2p/ordens" className="text-xs font-medium text-emerald-700 hover:underline">
            Ver todas
          </Link>
        </div>
        {trades.length === 0 ? (
          <p className="text-sm text-neutral-400">Você ainda não tem ordens P2P.</p>
        ) : (
          <ul className="divide-y divide-neutral-100">
            {trades.map((t) => (
              <li key={t.id}>
                <Link
                  href={`/p2p/ordens/${t.id}`}
                  className="flex items-center justify-between gap-3 py-3 text-sm hover:bg-neutral-50"
                >
                  <span>
                    {t.buyerId === user.id ? "Compra" : "Venda"} de {formatAsset(t.cryptoAmount, t.asset)}
                    <span className="ml-2 text-neutral-400">{formatDateTime(t.createdAt)}</span>
                  </span>
                  <StatusBadge status={t.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
