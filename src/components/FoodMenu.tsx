import { useEffect, useState } from 'react';
import { ImageOff, UtensilsCrossed, CheckCircle2 } from 'lucide-react';
import { QuantityStepper } from './QuantityStepper';
import type { MenuItem, SubmissionStatus } from '../types';
import { fetchMenu, submitOrder, ApiError } from '../lib/api';
interface FoodMenuProps {
  room: string;
}

export function FoodMenu({ room }: FoodMenuProps) {
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [status, setStatus] = useState<SubmissionStatus>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetchMenu()
      .then((items) => setMenu(items.filter((item) => item.available)))
      .catch((err) => setLoadError(err instanceof ApiError ? err.message : 'Could not load menu.'))
      .finally(() => setLoading(false));
  }, []);

  function adjust(name: string, delta: number) {
    setQuantities((prev) => {
      const next = Math.max(0, (prev[name] || 0) + delta);
      return { ...prev, [name]: next };
    });
  }

  const cartLines = menu
    .filter((item) => (quantities[item.name] || 0) > 0)
    .map((item) => ({ item, qty: quantities[item.name] }));

  const total = cartLines.reduce((sum, line) => sum + line.item.price * line.qty, 0);

async function handlePlaceOrder() {
  if (!room.trim()) {
    alert('Please enter your room number');
    return;
  }

  if (cartLines.length === 0) {
    alert('Please select at least one item');
    return;
  }

  setStatus('sending');
  setErrorMsg('');

  const itemsText = cartLines
    .map(
      (line) =>
        `${line.item.name} × ${line.qty} — ₹${line.item.price * line.qty}`
    )
    .join(', ');

  try {
    await submitOrder({
      room,
      type: 'Food',
      items: itemsText,
      total: `₹${total}`,
    });

    setStatus('success');
    setQuantities({});
    setTimeout(() => setStatus('idle'), 4000);
  } catch (err) {
    setStatus('error');
    setErrorMsg(
      err instanceof ApiError
        ? err.message
        : 'Could not place order. Try again.'
    );
  }
}

  const grouped = menu.reduce<Record<string, MenuItem[]>>((acc, item) => {
    (acc[item.category] ||= []).push(item);
    return acc;
  }, {});

  return (
    <section className={`px-5 pt-6 ${cartLines.length > 0 ? 'pb-28' : 'pb-4'}`}>
      <div className="flex items-baseline justify-between mb-4">
        <h2 className="font-display font-semibold text-xl text-ink">Food Menu</h2>
        <span className="text-xs text-brass font-medium uppercase tracking-wide">Priced in ₹</span>
      </div>

      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 rounded-2xl bg-sand/50 animate-pulse" />
          ))}
        </div>
      )}

      {!loading && loadError && (
        <div className="rounded-xl bg-clay/10 px-4 py-3 text-sm text-clay-dark">
          {loadError}
        </div>
      )}

      {!loading && !loadError && menu.length === 0 && (
        <div className="flex flex-col items-center gap-2 py-10 text-center">
          <UtensilsCrossed className="text-sand" size={28} />
          <p className="text-sm text-ink/50">Nothing on the menu right now.</p>
        </div>
      )}

      {!loading &&
        !loadError &&
        Object.entries(grouped).map(([category, items]) => (
          <div key={category} className="mb-5">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-ink/40 mb-2.5">
              {category}
            </h3>
            <div className="flex flex-col gap-3">
              {items.map((item) => {
                const qty = quantities[item.name] || 0;
                const imgBroken = brokenImages[item.name];
                return (
                  <div
                    key={item.name}
                    className={`rounded-2xl border p-3 flex items-center gap-3 transition-colors ${
                      qty > 0 ? 'border-clay/40 bg-clay/[0.04]' : 'border-sand bg-white'
                    }`}
                  >
                    <div className="w-16 h-16 rounded-xl bg-sand/40 flex-shrink-0 overflow-hidden flex items-center justify-center">
                      {item.imageUrl && !imgBroken ? (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-full h-full object-cover"
                          onError={() => setBrokenImages((prev) => ({ ...prev, [item.name]: true }))}
                        />
                      ) : (
                        <ImageOff className="text-ink/20" size={20} />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-ink text-sm leading-tight">{item.name}</p>
                      <p className="text-brass font-semibold text-sm mt-0.5">₹{item.price}</p>
                    </div>
                    <QuantityStepper
                      quantity={qty}
                      onIncrease={() => adjust(item.name, 1)}
                      onDecrease={() => adjust(item.name, -1)}
                      size="sm"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        ))}

      {status === 'success' && (
  <div className="mt-2 rounded-xl bg-sage-light px-4 py-3 text-sm font-medium text-sage animate-rise flex items-center gap-2">
    <CheckCircle2 size={18} strokeWidth={2.2} className="animate-check flex-shrink-0" />
    Order placed! Your food is on its way.
  </div>
)}

      {status === 'error' && (
        <div className="mt-2 rounded-xl bg-clay/10 px-4 py-3 text-sm font-medium text-clay-dark animate-rise">
          {errorMsg}
        </div>
      )}

      {cartLines.length > 0 && (
  <div className="fixed bottom-[76px] left-0 right-0 z-20 px-5">
    <div className="max-w-md mx-auto bg-ink text-paper rounded-2xl perforated-top shadow-[0_8px_24px_rgba(0,0,0,0.18)] animate-rise">
            <div className="px-5 pt-4 pb-3 flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-wide text-paper/50 font-medium">
  {room ? `Room ${room}` : 'Enter Room Number'} · {cartLines.length} item{cartLines.length > 1 ? 's' : ''}
</p>
                <p className="font-display text-xl font-semibold mt-0.5">
                  ₹{total}
                </p>
              </div>
              <button
                type="button"
                onClick={handlePlaceOrder}
                disabled={status === 'sending'}
                className="bg-brass text-ink font-semibold text-sm px-5 py-3 rounded-xl hover:bg-brass/90 active:scale-95 transition-all disabled:opacity-60"
              >
                {status === 'sending' ? 'Placing…' : 'Place Food Order'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
