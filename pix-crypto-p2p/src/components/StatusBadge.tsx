import type { TradeStatus } from "@/lib/types";
import { TRADE_STATUS_COLOR, TRADE_STATUS_LABEL } from "@/lib/format";

export default function StatusBadge({ status }: { status: TradeStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${TRADE_STATUS_COLOR[status]}`}
    >
      {TRADE_STATUS_LABEL[status]}
    </span>
  );
}
