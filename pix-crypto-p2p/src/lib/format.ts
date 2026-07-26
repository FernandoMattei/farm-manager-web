import type { Asset, TradeStatus } from "./types";

export function formatBRL(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function formatAsset(value: number, asset: Asset) {
  const decimals = asset === "BTC" ? 8 : 2;
  return `${value.toLocaleString("pt-BR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })} ${asset}`;
}

export function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

export const TRADE_STATUS_LABEL: Record<TradeStatus, string> = {
  AGUARDANDO_PAGAMENTO: "Aguardando pagamento PIX",
  PAGAMENTO_INFORMADO: "Pagamento informado",
  CONCLUIDA: "Concluída",
  CANCELADA: "Cancelada",
  EM_DISPUTA: "Em disputa",
};

export const TRADE_STATUS_COLOR: Record<TradeStatus, string> = {
  AGUARDANDO_PAGAMENTO: "bg-amber-100 text-amber-800 border-amber-300",
  PAGAMENTO_INFORMADO: "bg-blue-100 text-blue-800 border-blue-300",
  CONCLUIDA: "bg-emerald-100 text-emerald-800 border-emerald-300",
  CANCELADA: "bg-neutral-100 text-neutral-600 border-neutral-300",
  EM_DISPUTA: "bg-red-100 text-red-800 border-red-300",
};
