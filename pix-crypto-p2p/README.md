# PixCripto P2P

Protótipo web (Next.js + TypeScript + Tailwind) de uma plataforma onde uma
pessoa deposita via PIX e recebe cripto por meio de uma operação P2P com
escrow entre usuários.

## O que é isto

- **Prototipagem, sem integrações reais.** Não há gateway de pagamento PIX
  nem exchange/liquidez real por trás — tudo é simulado.
- **Dados em memória.** O "banco de dados" é um store em memória
  (`src/lib/store.ts`), semeado com 3 usuários demo. Os dados resetam a
  cada reinício do processo.
- **Login mock.** Sem senha: você escolhe um dos usuários demo na tela de
  login para simular sessões diferentes.

## Modelo de negócio simulado (P2P com escrow)

1. Um usuário **vende** cripto: cria uma oferta informando ativo (USDT ou
   BTC), preço em BRL, limites por ordem e quantidade total. Essa
   quantidade é imediatamente travada em escrow (sai do saldo disponível e
   vai para o saldo travado do vendedor).
2. Outro usuário **compra**: escolhe uma oferta, informa quanto quer
   depositar em BRL e a plataforma gera um código PIX simulado
   (copia-e-cola) e a chave PIX do vendedor.
3. O comprador paga (fora do sistema, de forma simulada) e clica em
   **"Marquei como pago"**.
4. O vendedor confere o recebimento e clica em **"Confirmar recebimento e
   liberar cripto"** — a cripto sai do escrow do vendedor e entra no saldo
   disponível do comprador.
5. A qualquer momento antes da conclusão é possível **cancelar** (devolve
   a cripto ao vendedor) ou **abrir disputa** caso uma das partes alegue
   não ter recebido o combinado.

## Rodando localmente

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

## Próximos passos para produção

Isto é apenas um protótipo de fluxo/UX. Para uma versão real seria
necessário, entre outros pontos: integração com um provedor de pagamentos
PIX (webhook de confirmação de recebimento em vez de o comprador "marcar
como pago" manualmente), custódia real de cripto, KYC/AML, persistência em
banco de dados, e conformidade regulatória (o serviço se enquadra como
intermediação de câmbio/valores no Brasil).
