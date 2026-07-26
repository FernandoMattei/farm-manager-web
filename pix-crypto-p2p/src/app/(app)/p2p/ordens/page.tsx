import Link from "next/link";
import { getSessionUser } from "@/lib/session";
import { getStore } from "@/lib/store";
import { formatAsset, formatBRL, formatDateTime } from "@/lib/format";
import StatusBadge from "@/components/StatusBadge";

export default async function OrdensPage() {
  const user = (await getSessionUser())!;
  const trades = getStore().listTradesForUser(user.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Minhas ordens</h1>
        <p className="mt-1 text-sm text-neutral-500">Histórico de compras e vendas P2P.</p>
      </div>

      {trades.length === 0 ? (
        <p className="text-sm text-neutral-400">
          Nenhuma ordem ainda. Visite o{" "}
          <Link href="/p2p" className="text-emerald-700 hover:underline">
            mural P2P
          </Link>{" "}
          para comprar cripto com PIX.
        </p>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
          <ul className="divide-y divide-neutral-100">
            {trades.map((t) => {
              const isBuyer = t.buyerId === user.id;
              return (
                <li key={t.id}>
                  <Link
                    href={`/p2p/ordens/${t.id}`}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-sm hover:bg-neutral-50"
                  >
                    <div>
                      <p className="font-medium">
                        {isBuyer ? "Compra" : "Venda"} de {formatAsset(t.cryptoAmount, t.asset)}
                      </p>
                      <p className="text-xs text-neutral-400">
                        {formatBRL(t.brlAmount)} · {formatDateTime(t.createdAt)}
                      </p>
                    </div>
                    <StatusBadge status={t.status} />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
