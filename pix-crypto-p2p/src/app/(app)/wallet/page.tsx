import { getSessionUser } from "@/lib/session";
import { formatAsset } from "@/lib/format";
import type { Asset } from "@/lib/types";

export default async function WalletPage() {
  const user = (await getSessionUser())!;
  const assets: Asset[] = ["USDT", "BTC"];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Carteira</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Saldos e chave PIX usados nas operações P2P (dados fictícios).
        </p>
      </div>

      <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
        <p className="text-sm font-medium text-neutral-500">Sua chave PIX de recebimento</p>
        <p className="mt-1 font-mono text-lg">{user.pixKey}</p>
        <p className="mt-1 text-xs text-neutral-400">
          Usada quando você vende cripto: os compradores enviam o PIX para essa chave.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {assets.map((asset) => {
          const balance = user.wallet[asset];
          const total = balance.available + balance.locked;
          return (
            <div key={asset} className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-neutral-500">{asset}</p>
                <p className="text-xs text-neutral-400">Total: {formatAsset(total, asset)}</p>
              </div>
              <p className="mt-1 text-2xl font-semibold">{formatAsset(balance.available, asset)}</p>
              <p className="text-xs text-neutral-500">disponível</p>
              {balance.locked > 0 && (
                <p className="mt-2 text-sm text-amber-600">
                  {formatAsset(balance.locked, asset)}{" "}
                  <span className="text-xs">travado em escrow de ofertas ativas</span>
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
