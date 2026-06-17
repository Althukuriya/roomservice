import { Minus, Plus } from 'lucide-react';

interface QuantityStepperProps {
  quantity: number;
  onIncrease: () => void;
  onDecrease: () => void;
  size?: 'sm' | 'md';
}

export function QuantityStepper({ quantity, onIncrease, onDecrease, size = 'md' }: QuantityStepperProps) {
  const dims = size === 'sm' ? 'w-7 h-7' : 'w-8 h-8';
  const iconSize = size === 'sm' ? 14 : 16;

  return (
    <div className="flex items-center gap-2.5 select-none">
      <button
        type="button"
        onClick={onDecrease}
        disabled={quantity === 0}
        aria-label="Decrease quantity"
        className={`${dims} rounded-full flex items-center justify-center border transition-colors ${
          quantity === 0
            ? 'border-sand text-sand cursor-not-allowed'
            : 'border-clay text-clay hover:bg-clay hover:text-paper active:scale-90'
        }`}
      >
        <Minus size={iconSize} strokeWidth={2.5} />
      </button>
      <span className="font-sans font-semibold text-ink w-5 text-center tabular-nums">
        {quantity}
      </span>
      <button
        type="button"
        onClick={onIncrease}
        aria-label="Increase quantity"
        className={`${dims} rounded-full flex items-center justify-center bg-clay text-paper hover:bg-clay-dark active:scale-90 transition-colors`}
      >
        <Plus size={iconSize} strokeWidth={2.5} />
      </button>
    </div>
  );
}
