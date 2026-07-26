export type Asset = "USDT" | "BTC";

export interface User {
  id: string;
  name: string;
  email: string;
  pixKey: string;
  avatarColor: string;
  wallet: Record<Asset, { available: number; locked: number }>;
}

export type OfferStatus = "ATIVA" | "PAUSADA" | "ENCERRADA";

export interface Offer {
  id: string;
  sellerId: string;
  asset: Asset;
  pricePerUnitBRL: number;
  minBRL: number;
  maxBRL: number;
  totalAmount: number;
  remainingAmount: number;
  status: OfferStatus;
  createdAt: string;
}

export type TradeStatus =
  | "AGUARDANDO_PAGAMENTO"
  | "PAGAMENTO_INFORMADO"
  | "CONCLUIDA"
  | "CANCELADA"
  | "EM_DISPUTA";

export interface TradeEvent {
  status: TradeStatus;
  at: string;
  by: string;
  note?: string;
}

export interface Trade {
  id: string;
  offerId: string;
  sellerId: string;
  buyerId: string;
  asset: Asset;
  cryptoAmount: number;
  brlAmount: number;
  pricePerUnit: number;
  status: TradeStatus;
  pixCopiaCola: string;
  paymentDeadline: string;
  createdAt: string;
  history: TradeEvent[];
}
