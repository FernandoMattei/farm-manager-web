"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { formatAsset, formatBRL, formatDateTime, TRADE_STATUS_LABEL } from "@/lib/format";
import StatusBadge from "@/components/StatusBadge";
import type { Trade } from "@/lib/types";

interface TradeResponse {
  trade: Trade;
  currentUserId: string;
  sellerName: string;
  buyerName: string;
  sellerPixKey: string;
}

export default function OrdemDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [data, setData] = useState<TradeResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  const load = useCallback(() => {
    fetch(`/api/trades/${params.id}`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error ?? "Erro ao carregar ordem");
        setData(json);
      })
      .catch((err) => setError(err.message));
  }, [params.id]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  async function runAction(action: string, note?: string) {
    setActionLoading(action);
    setError(null);
    try {
      const res = await fetch(`/api/trades/${params.id}/actions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, note }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Erro ao executar ação");
      load();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado");
    } finally {
      setActionLoading(null);
    }
  }

  if (error && !data) {
    return <p className="text-sm text-red-600">{error}</p>;
  }
  if (!data) {
    return <p className="text-sm text-neutral-400">Carregando ordem…</p>;
  }

  const { trade, currentUserId, sellerName, buyerName, sellerPixKey } = data;
  const isBuyer = trade.buyerId === currentUserId;
  const isSeller = trade.sellerId === currentUserId;
  const deadlineMs = new Date(trade.paymentDeadline).getTime();
  const secondsLeft = Math.max(0, Math.floor((deadlineMs - now) / 1000));
  const expired = secondsLeft === 0 && trade.status === "AGUARDANDO_PAGAMENTO";
  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");

  function copyPixCode() {
    navigator.clipboard.writeText(trade.pixCopiaCola).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {isBuyer ? "Compra" : "Venda"} de {formatAsset(trade.cryptoAmount, trade.asset)}
          </h1>
          <p className="mt-1 text-sm text-neutral-500">
            {formatBRL(trade.brlAmount)} · preço {formatBRL(trade.pricePerUnit)}/{trade.asset} ·{" "}
            {formatDateTime(trade.createdAt)}
          </p>
        </div>
        <StatusBadge status={trade.status} />
      </div>

      <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-neutral-500">Vendedor</p>
            <p className="font-medium">{sellerName}</p>
          </div>
          <div>
            <p className="text-neutral-500">Comprador</p>
            <p className="font-medium">{buyerName}</p>
          </div>
        </div>
      </div>

      {trade.status === "AGUARDANDO_PAGAMENTO" && isBuyer && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-emerald-900">Pague via PIX</h2>
            {!expired ? (
              <span className="text-xs font-medium text-emerald-800">
                expira em {minutes}:{seconds}
              </span>
            ) : (
              <span className="text-xs font-medium text-red-700">expirado</span>
            )}
          </div>
          <p className="text-xs text-neutral-600">Chave PIX do vendedor: {sellerPixKey}</p>
          <p className="mt-1 text-xs text-neutral-600">
            Valor exato a enviar: <span className="font-semibold">{formatBRL(trade.brlAmount)}</span>
          </p>
          <div className="mt-3 flex items-center gap-2 rounded-lg border border-neutral-200 bg-white p-2">
            <code className="flex-1 truncate text-xs text-neutral-600">{trade.pixCopiaCola}</code>
            <button
              onClick={copyPixCode}
              className="shrink-0 rounded-md bg-neutral-900 px-2 py-1 text-xs font-medium text-white"
            >
              {copied ? "Copiado!" : "Copiar"}
            </button>
          </div>
          <p className="mt-2 text-[11px] text-neutral-500">
            Código PIX simulado para fins de demonstração — não representa uma cobrança real.
          </p>
          <div className="mt-4 flex gap-3">
            <button
              onClick={() => runAction("mark-paid")}
              disabled={actionLoading !== null || expired}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:opacity-50"
            >
              {actionLoading === "mark-paid" ? "Enviando…" : "Marquei como pago"}
            </button>
            <button
              onClick={() => runAction("cancel")}
              disabled={actionLoading !== null}
              className="rounded-xl border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-50"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {trade.status === "AGUARDANDO_PAGAMENTO" && isSeller && (
        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <p className="text-sm text-neutral-600">
            Aguardando o comprador realizar o pagamento via PIX. A cripto já está travada em
            escrow e só será liberada após sua confirmação de recebimento.
          </p>
          <button
            onClick={() => runAction("cancel")}
            disabled={actionLoading !== null}
            className="mt-3 rounded-xl border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-50"
          >
            Cancelar ordem
          </button>
        </div>
      )}

      {trade.status === "PAGAMENTO_INFORMADO" && isSeller && (
        <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5">
          <h2 className="text-sm font-semibold text-blue-900">
            O comprador informou que pagou via PIX
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            Confira em seu extrato se o PIX de {formatBRL(trade.brlAmount)} chegou antes de
            liberar a cripto — a liberação é irreversível.
          </p>
          <div className="mt-4 flex gap-3">
            <button
              onClick={() => runAction("confirm")}
              disabled={actionLoading !== null}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:opacity-50"
            >
              {actionLoading === "confirm" ? "Liberando…" : "Confirmar recebimento e liberar cripto"}
            </button>
            <button
              onClick={() => runAction("dispute")}
              disabled={actionLoading !== null}
              className="rounded-xl border border-red-300 px-4 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:opacity-50"
            >
              Não recebi, abrir disputa
            </button>
          </div>
        </div>
      )}

      {trade.status === "PAGAMENTO_INFORMADO" && isBuyer && (
        <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5">
          <p className="text-sm text-neutral-600">
            Você informou o pagamento. Aguardando o vendedor confirmar o recebimento do PIX
            para liberar a cripto do escrow.
          </p>
          <button
            onClick={() => runAction("dispute")}
            disabled={actionLoading !== null}
            className="mt-3 rounded-xl border border-red-300 px-4 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:opacity-50"
          >
            Vendedor não confirma, abrir disputa
          </button>
        </div>
      )}

      {trade.status === "EM_DISPUTA" && isSeller && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <p className="text-sm text-neutral-700">
            Disputa aberta. Resolva confirmando o recebimento (libera a cripto ao comprador)
            ou cancelando a ordem (devolve a cripto para você).
          </p>
          <div className="mt-4 flex gap-3">
            <button
              onClick={() => runAction("confirm")}
              disabled={actionLoading !== null}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:opacity-50"
            >
              Confirmar recebimento
            </button>
            <button
              onClick={() => runAction("cancel")}
              disabled={actionLoading !== null}
              className="rounded-xl border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-50"
            >
              Cancelar ordem
            </button>
          </div>
        </div>
      )}

      {trade.status === "EM_DISPUTA" && isBuyer && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <p className="text-sm text-neutral-700">
            Disputa aberta. Aguardando o vendedor confirmar o recebimento do PIX ou cancelar a
            ordem.
          </p>
        </div>
      )}

      {expired && trade.status === "AGUARDANDO_PAGAMENTO" && (
        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <p className="text-sm text-neutral-600">
            O prazo para pagamento expirou. {isSeller ? "Você" : "O comprador"} pode cancelar a
            ordem para devolver a cripto ao vendedor.
          </p>
        </div>
      )}

      {(trade.status === "CONCLUIDA" || trade.status === "CANCELADA") && (
        <div className="rounded-2xl border border-neutral-200 bg-white p-5 text-sm text-neutral-600">
          Ordem {TRADE_STATUS_LABEL[trade.status].toLowerCase()}.
        </div>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold text-neutral-700">Histórico</h2>
        <ol className="space-y-3 border-l border-neutral-200 pl-4">
          {trade.history.map((h, i) => (
            <li key={i} className="relative text-sm">
              <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-emerald-500" />
              <p className="font-medium">{TRADE_STATUS_LABEL[h.status]}</p>
              {h.note && <p className="text-neutral-500">{h.note}</p>}
              <p className="text-xs text-neutral-400">{formatDateTime(h.at)}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
