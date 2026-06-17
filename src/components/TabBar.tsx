import { BellRing, UtensilsCrossed, Lock } from 'lucide-react';

export type TabKey = 'services' | 'food';

interface TabBarProps {
  active: TabKey;
  onChange: (tab: TabKey) => void;
  foodAvailable: boolean;
  foodWindowLabel: string;
}

export function TabBar({ active, onChange, foodAvailable, foodWindowLabel }: TabBarProps) {
  return (
    <div className="fixed bottom-5 left-0 right-0 z-30 flex justify-center px-5 pointer-events-none">
      <div className="pointer-events-auto bg-white border border-sand rounded-full shadow-[0_8px_24px_rgba(28,27,25,0.12)] p-1.5 flex gap-1 max-w-md w-full">
        <button
          type="button"
          onClick={() => onChange('services')}
          className={`flex-1 flex items-center justify-center gap-1.5 rounded-full py-2.5 text-sm font-semibold transition-colors ${
            active === 'services'
              ? 'bg-clay text-paper'
              : 'text-ink/60 hover:bg-sand/60'
          }`}
        >
          <BellRing size={16} strokeWidth={2.2} />
          Room Services
        </button>

        <button
          type="button"
          onClick={() => foodAvailable && onChange('food')}
          disabled={!foodAvailable}
          title={!foodAvailable ? `Food ordering available ${foodWindowLabel}` : undefined}
          className={`flex-1 flex items-center justify-center gap-1.5 rounded-full py-2.5 text-sm font-semibold transition-colors ${
            !foodAvailable
              ? 'text-ink/30 cursor-not-allowed'
              : active === 'food'
                ? 'bg-clay text-paper'
                : 'text-ink/60 hover:bg-sand/60'
          }`}
        >
          {foodAvailable ? (
            <UtensilsCrossed size={16} strokeWidth={2.2} />
          ) : (
            <Lock size={14} strokeWidth={2.2} />
          )}
          Food Order
        </button>
      </div>
    </div>
  );
}