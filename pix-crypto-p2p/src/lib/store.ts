import { randomUUID } from "crypto";
import type { Asset, Offer, Trade, TradeStatus, User } from "./types";

// In-memory mock store. Data resets whenever the dev/server process restarts.
// This is intentional for a prototype: there is no real bank or exchange
// integration behind it.

declare global {
  var __PIX_P2P_STORE__: Store | undefined;
}

class Store {
  users = new Map<string, User>();
  offers = new Map<string, Offer>();
  trades = new Map<string, Trade>();

  constructor() {
    this.seed();
  }

  private seed() {
    const demoUsers: User[] = [
      {
        id: "u_ana",
        name: "Ana Torres",
        email: "ana@exemplo.com",
        pixKey: "ana@exemplo.com",
        avatarColor: "#4CAF50",
        wallet: {
          USDT: { available: 5000, locked: 0 },
          BTC: { available: 0.5, locked: 0 },
        },
      },
      {
        id: "u_bruno",
        name: "Bruno Lima",
        email: "bruno@exemplo.com",
        pixKey: "+55 11 99999-0001",
        avatarColor: "#2196F3",
        wallet: {
          USDT: { available: 800, locked: 0 },
          BTC: { available: 0.02, locked: 0 },
        },
      },
      {
        id: "u_carla",
        name: "Carla Souza",
        email: "carla@exemplo.com",
        pixKey: "111.222.333-44",
        avatarColor: "#FF9800",
        wallet: {
          USDT: { available: 1200, locked: 0 },
          BTC: { available: 0.08, locked: 0 },
        },
      },
    ];
    for (const u of demoUsers) this.users.set(u.id, u);

    const offer = this.createOffer({
      sellerId: "u_ana",
      asset: "USDT",
      pricePerUnitBRL: 5.42,
      minBRL: 50,
      maxBRL: 2000,
      totalAmount: 1000,
    });
    void offer;

    this.createOffer({
      sellerId: "u_carla",
      asset: "BTC",
      pricePerUnitBRL: 352000,
      minBRL: 200,
      maxBRL: 5000,
      totalAmount: 0.05,
    });
  }

  listUsers() {
    return Array.from(this.users.values());
  }

  getUser(id: string) {
    return this.users.get(id) ?? null;
  }

  listOffers(status?: Offer["status"]) {
    return Array.from(this.offers.values())
      .filter((o) => (status ? o.status === status : true))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  getOffer(id: string) {
    return this.offers.get(id) ?? null;
  }

  createOffer(input: {
    sellerId: string;
    asset: Asset;
    pricePerUnitBRL: number;
    minBRL: number;
    maxBRL: number;
    totalAmount: number;
  }): Offer {
    const seller = this.getUser(input.sellerId);
    if (!seller) throw new Error("Vendedor não encontrado");
    const balance = seller.wallet[input.asset];
    if (balance.available < input.totalAmount) {
      throw new Error("Saldo disponível insuficiente para criar a oferta");
    }
    balance.available -= input.totalAmount;
    balance.locked += input.totalAmount;

    const offer: Offer = {
      id: randomUUID(),
      sellerId: input.sellerId,
      asset: input.asset,
      pricePerUnitBRL: input.pricePerUnitBRL,
      minBRL: input.minBRL,
      maxBRL: input.maxBRL,
      totalAmount: input.totalAmount,
      remainingAmount: input.totalAmount,
      status: "ATIVA",
      createdAt: new Date().toISOString(),
    };
    this.offers.set(offer.id, offer);
    return offer;
  }

  listTradesForUser(userId: string) {
    return Array.from(this.trades.values())
      .filter((t) => t.buyerId === userId || t.sellerId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  getTrade(id: string) {
    return this.trades.get(id) ?? null;
  }

  createTrade(input: { offerId: string; buyerId: string; brlAmount: number }): Trade {
    const offer = this.getOffer(input.offerId);
    if (!offer) throw new Error("Oferta não encontrada");
    if (offer.status !== "ATIVA") throw new Error("Oferta não está ativa");
    if (offer.sellerId === input.buyerId) {
      throw new Error("Você não pode comprar da sua própria oferta");
    }
    if (input.brlAmount < offer.minBRL || input.brlAmount > offer.maxBRL) {
      throw new Error(
        `Valor deve estar entre R$ ${offer.minBRL} e R$ ${offer.maxBRL}`
      );
    }
    const cryptoAmount = input.brlAmount / offer.pricePerUnitBRL;
    if (cryptoAmount > offer.remainingAmount) {
      throw new Error("Quantidade indisponível nesta oferta");
    }

    offer.remainingAmount -= cryptoAmount;
    if (offer.remainingAmount <= 1e-8) {
      offer.status = "ENCERRADA";
    }

    const now = new Date();
    const deadline = new Date(now.getTime() + 15 * 60 * 1000);
    const trade: Trade = {
      id: randomUUID(),
      offerId: offer.id,
      sellerId: offer.sellerId,
      buyerId: input.buyerId,
      asset: offer.asset,
      cryptoAmount,
      brlAmount: input.brlAmount,
      pricePerUnit: offer.pricePerUnitBRL,
      status: "AGUARDANDO_PAGAMENTO",
      pixCopiaCola: this.fakePixCode(input.brlAmount),
      paymentDeadline: deadline.toISOString(),
      createdAt: now.toISOString(),
      history: [
        {
          status: "AGUARDANDO_PAGAMENTO",
          at: now.toISOString(),
          by: input.buyerId,
          note: "Ordem criada, aguardando pagamento via PIX",
        },
      ],
    };
    this.trades.set(trade.id, trade);
    return trade;
  }

  private fakePixCode(brlAmount: number) {
    const raw = `00020126PROTOTIPO-PIX-P2P52040000530398654${brlAmount
      .toFixed(2)
      .replace(".", "")}5802BR6009SAOPAULO62070503***${randomUUID().slice(0, 8)}6304`;
    return raw.toUpperCase();
  }

  private transition(trade: Trade, status: TradeStatus, by: string, note?: string) {
    trade.status = status;
    trade.history.push({ status, at: new Date().toISOString(), by, note });
  }

  markPaid(tradeId: string, byUserId: string): Trade {
    const trade = this.mustGetTrade(tradeId);
    if (trade.buyerId !== byUserId) throw new Error("Apenas o comprador pode informar o pagamento");
    if (trade.status !== "AGUARDANDO_PAGAMENTO") {
      throw new Error("Ordem não está aguardando pagamento");
    }
    this.transition(trade, "PAGAMENTO_INFORMADO", byUserId, "Comprador informou pagamento via PIX");
    return trade;
  }

  confirmReceipt(tradeId: string, byUserId: string): Trade {
    const trade = this.mustGetTrade(tradeId);
    if (trade.sellerId !== byUserId) throw new Error("Apenas o vendedor pode confirmar o recebimento");
    if (trade.status !== "PAGAMENTO_INFORMADO" && trade.status !== "EM_DISPUTA") {
      throw new Error("Ordem não está aguardando confirmação");
    }
    const seller = this.mustGetUser(trade.sellerId);
    const buyer = this.mustGetUser(trade.buyerId);
    const sellerBalance = seller.wallet[trade.asset];
    sellerBalance.locked -= trade.cryptoAmount;
    buyer.wallet[trade.asset].available += trade.cryptoAmount;
    this.transition(trade, "CONCLUIDA", byUserId, "Vendedor confirmou recebimento do PIX e liberou a cripto");
    return trade;
  }

  cancelTrade(tradeId: string, byUserId: string, note?: string): Trade {
    const trade = this.mustGetTrade(tradeId);
    if (trade.buyerId !== byUserId && trade.sellerId !== byUserId) {
      throw new Error("Você não participa desta ordem");
    }
    if (trade.status === "CONCLUIDA" || trade.status === "CANCELADA") {
      throw new Error("Ordem já foi finalizada");
    }
    const seller = this.mustGetUser(trade.sellerId);
    seller.wallet[trade.asset].locked -= trade.cryptoAmount;
    seller.wallet[trade.asset].available += trade.cryptoAmount;

    const offer = this.getOffer(trade.offerId);
    if (offer) {
      offer.remainingAmount += trade.cryptoAmount;
      if (offer.status === "ENCERRADA" && offer.remainingAmount > 1e-8) {
        offer.status = "ATIVA";
      }
    }

    this.transition(trade, "CANCELADA", byUserId, note ?? "Ordem cancelada, cripto devolvida ao vendedor");
    return trade;
  }

  openDispute(tradeId: string, byUserId: string, note?: string): Trade {
    const trade = this.mustGetTrade(tradeId);
    if (trade.buyerId !== byUserId && trade.sellerId !== byUserId) {
      throw new Error("Você não participa desta ordem");
    }
    if (trade.status !== "PAGAMENTO_INFORMADO") {
      throw new Error("Só é possível abrir disputa após o pagamento ser informado");
    }
    this.transition(trade, "EM_DISPUTA", byUserId, note ?? "Disputa aberta entre as partes");
    return trade;
  }

  private mustGetTrade(id: string) {
    const trade = this.trades.get(id);
    if (!trade) throw new Error("Ordem não encontrada");
    return trade;
  }

  private mustGetUser(id: string) {
    const user = this.users.get(id);
    if (!user) throw new Error("Usuário não encontrado");
    return user;
  }
}

export function getStore(): Store {
  if (!global.__PIX_P2P_STORE__) {
    global.__PIX_P2P_STORE__ = new Store();
  }
  return global.__PIX_P2P_STORE__;
}
