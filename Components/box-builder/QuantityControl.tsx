import { Minus, Plus } from "lucide-react";

interface QuantityControlProps {
  label: string;
  quantity: number;
  canIncrease: boolean;
  onChange: (quantity: number) => void;
}

export default function QuantityControl({
  label,
  quantity,
  canIncrease,
  onChange,
}: QuantityControlProps) {
  const button =
    "flex h-8 w-8 items-center justify-center rounded-full text-[#8a7560] transition enabled:hover:bg-[#f0ebe3] enabled:cursor-pointer disabled:opacity-40";
  return (
    <div className="flex items-center gap-1 rounded-full border border-[#d8cfc5] bg-white">
      <button
        type="button"
        onClick={() => onChange(quantity - 1)}
        className={button}
        aria-label={quantity === 1 ? `Remove ${label}` : `One less ${label}`}
      >
        <Minus size={12} />
      </button>
      <span className="min-w-5 text-center text-sm text-[#2c2420]">{quantity}</span>
      <button
        type="button"
        disabled={!canIncrease}
        onClick={() => onChange(quantity + 1)}
        className={button}
        aria-label={`One more ${label}`}
      >
        <Plus size={12} />
      </button>
    </div>
  );
}
