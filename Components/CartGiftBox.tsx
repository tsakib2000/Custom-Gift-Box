import { Trash2 } from "lucide-react";
import { GIFT_BOX_KEY } from "@/lib/gift-box";
import { formatMoney } from "@/lib/shopify/display";
import type { CartLine } from "@/lib/shopify/types";

interface CartGiftBoxProps {
  code: string;
  lines: CartLine[];
  disabled: boolean;
  onRemove: () => void;
}

/** A finished gift box in the cart. It is removed as a whole, never in parts. */
export default function CartGiftBox({
  code,
  lines,
  disabled,
  onRemove,
}: CartGiftBoxProps) {
  const total = lines.reduce((n, line) => n + Number(line.cost.totalAmount.amount), 0);

  return (
    <li className="rounded-xl border border-[#e8e0d6] bg-white p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-xs font-semibold tracking-[0.14em] text-[#8a7560] uppercase">
          Gift box {code}
        </h3>
        <button
          type="button"
          disabled={disabled}
          onClick={onRemove}
          className="cursor-pointer p-1 text-[#c4b8a8] transition hover:text-[#b4534a] disabled:opacity-50"
          aria-label={`Remove gift box ${code}`}
        >
          <Trash2 size={14} />
        </button>
      </div>
      <ul className="grid gap-2 text-sm text-[#2c2420]">
        {lines.map((line) => (
          <li key={line.id}>
            <div className="flex justify-between gap-3">
              <span>
                {line.quantity > 1 && `${line.quantity} × `}
                {line.merchandise.product.title}
                {line.merchandise.title !== "Default Title" && ` (${line.merchandise.title})`}
              </span>
              <span className="whitespace-nowrap">{formatMoney(line.cost.totalAmount)}</span>
            </div>
            {line.attributes
              .filter(({ key }) => key !== GIFT_BOX_KEY)
              .map(({ key, value }) => (
                <p key={key} className="line-clamp-2 text-xs break-words text-[#8a7560]">
                  {key}: {value}
                </p>
              ))}
          </li>
        ))}
      </ul>
      <p className="mt-3 flex justify-between border-t border-[#eee6dc] pt-2 text-sm font-medium text-[#2c2420]">
        <span>Gift box total</span>
        <span>
          {formatMoney({
            amount: String(total),
            currencyCode: lines[0].cost.totalAmount.currencyCode,
          })}
        </span>
      </p>
    </li>
  );
}
