import { useEffect, useState } from 'react';
import {
  Send,
  Droplet,
  Coffee,
  CupSoda,
  BedDouble,
  Sparkles,
  Brush,
  Plug,
  Wine,
  BellRing,
  CheckCircle2,
  type LucideIcon,
} from 'lucide-react';
import { QuantityStepper } from './QuantityStepper';
import type { ServiceItem, SubmissionStatus } from '../types';
import { fetchServices, submitOrder, ApiError } from '../lib/api';

interface RoomServicesProps {
  room: string;
}

function getIconForItem(name: string): LucideIcon {
  const n = name.toLowerCase();
  if (n.includes('water')) return Droplet;
  if (n.includes('tea')) return Coffee;
  if (n.includes('coffee')) return Coffee;
  if (n.includes('cold drink') || n.includes('soda') || n.includes('juice')) return CupSoda;
  if (n.includes('wine') || n.includes('beer') || n.includes('alcohol')) return Wine;
  if (n.includes('pillow') || n.includes('blanket') || n.includes('bed')) return BedDouble;
  if (n.includes('toiletries') || n.includes('soap') || n.includes('shampoo')) return Sparkles;
  if (n.includes('clean')) return Brush;
  if (n.includes('extension') || n.includes('cord') || n.includes('charger')) return Plug;
  return BellRing;
}

export function RoomServices({ room }: RoomServicesProps) {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [note, setNote] = useState('');
  const [status, setStatus] = useState<SubmissionStatus>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchServices()
      .then((items) => setServices(items.filter((item) => item.available)))
      .catch((err) => setLoadError(err instanceof ApiError ? err.message : 'Could not load services.'))
      .finally(() => setLoading(false));
  }, []);

  const hasSelection = Object.values(quantities).some((q) => q > 0);

  function adjust(name: string, delta: number) {
    setQuantities((prev) => {
      const next = Math.max(0, (prev[name] || 0) + delta);
      return { ...prev, [name]: next };
    });
  }

  const cartLines = services
    .filter((item) => (quantities[item.name] || 0) > 0)
    .map((item) => ({ item, qty: quantities[item.name] }));

  const total = cartLines.reduce((sum, line) => sum + line.item.price * line.qty, 0);
  const hasPaidItems = cartLines.some((line) => line.item.price > 0);

  async function handleSend() {
    if (!room.trim()) {
      alert('Please enter your room number');
      return;
    }

    if (!hasSelection && !note.trim()) {
      alert('Please select a service or enter a special request');
      return;
    }

    setStatus('sending');
    setErrorMsg('');

    const itemsText = cartLines
      .map(({ item, qty }) =>
        item.price > 0
          ? `${item.name} x ${qty} - Rs.${item.price * qty}`
          : `${item.name} x ${qty}`
      )
      .join(', ');

    try {
      await submitOrder({
        room,
        type: 'Service',
        items: itemsText || 'Special request only',
        total: hasPaidItems ? `Rs.${total}` : '—',
        notes: note.trim(),
      });
      setStatus('success');
      setQuantities({});
      setNote('');
      setTimeout(() => setStatus('idle'), 4000);
    } catch (err) {
      setStatus('error');
      setErrorMsg(err instanceof ApiError ? err.message : 'Could not send request. Try again.');
    }
  }

  return (
    <section className={`px-5 pt-6 ${hasPaidItems ? 'pb-28' : 'pb-2'}`}>
      <div className="flex items-baseline justify-between mb-4">
        <div>
          <h2 className="font-display font-semibold text-xl text-ink">
            Room Services
          </h2>

          <p className="text-xs text-ink/50 mt-1">
            {room ? `Room ${room}` : 'Enter your room number first'}
          </p>
        </div>
        <span className="text-xs text-sage font-medium uppercase tracking-wide">Some items charged</span>
      </div>

      {loading && (
        <div className="grid grid-cols-2 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 rounded-2xl bg-sand/50 animate-pulse" />
          ))}
        </div>
      )}

      {!loading && loadError && (
        <div className="rounded-xl bg-clay/10 px-4 py-3 text-sm text-clay-dark">
          {loadError}
        </div>
      )}

      {!loading && !loadError && services.length === 0 && (
        <p className="text-sm text-ink/50 py-6 text-center">No services available right now.</p>
      )}

      {!loading && !loadError && services.length > 0 && (
        <div className="grid grid-cols-2 gap-3">
          {services.map((item) => {
            const qty = quantities[item.name] || 0;
            const Icon = getIconForItem(item.name);
            return (
              <div
                key={item.name}
                className={`rounded-2xl border p-3.5 flex flex-col gap-2.5 transition-colors ${
                  qty > 0 ? 'border-clay/40 bg-clay/[0.04]' : 'border-sand bg-white'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Icon size={18} strokeWidth={2} className="text-clay flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink leading-tight">{item.name}</p>
                    <p className={`text-xs mt-0.5 ${item.price > 0 ? 'text-brass font-semibold' : 'text-sage'}`}>
                      {item.price > 0 ? `Rs.${item.price}` : 'Free'}
                    </p>
                  </div>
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
      )}

      <div className="mt-4">
        <label htmlFor="special-request" className="block text-sm font-medium text-ink mb-1.5">
          Special request
        </label>
        <textarea
          id="special-request"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="e.g. less sugar in tea, extra towels..."
          rows={2}
          className="w-full rounded-xl border border-sand bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink/40 focus:border-clay outline-none resize-none"
        />
      </div>

      <button
        type="button"
        onClick={handleSend}
        disabled={status === 'sending'}
        className={`mt-4 w-full rounded-2xl py-3.5 flex items-center justify-center gap-2 font-sans font-semibold text-base transition-all ${
          status === 'sending'
            ? 'bg-sand text-ink/40 cursor-not-allowed'
            : 'bg-clay text-paper hover:bg-clay-dark active:scale-[0.98]'
        }`}
      >
        <Send size={18} strokeWidth={2.2} />
        {status === 'sending' ? 'Sending…' : 'Send Request'}
      </button>

      {status === 'success' && (
        <div className="mt-3 rounded-xl bg-sage-light px-4 py-3 text-sm font-medium text-sage animate-rise flex items-center gap-2">
          <CheckCircle2 size={18} strokeWidth={2.2} className="animate-check flex-shrink-0" />
          Request sent! We'll be there shortly.
        </div>
      )}

      {status === 'error' && (
        <div className="mt-3 rounded-xl bg-clay/10 px-4 py-3 text-sm font-medium text-clay-dark animate-rise">
          {errorMsg}
        </div>
      )}

      {hasPaidItems && (
        <div className="fixed bottom-[76px] left-0 right-0 z-20 px-5">
          <div className="max-w-md mx-auto bg-ink text-paper rounded-2xl perforated-top shadow-[0_8px_24px_rgba(0,0,0,0.18)] animate-rise">
            <div className="px-5 pt-4 pb-3 flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-wide text-paper/50 font-medium">
                  {room ? `Room ${room}` : 'Enter Room Number'} · {cartLines.length} item{cartLines.length > 1 ? 's' : ''}
                </p>
                <p className="font-display text-xl font-semibold mt-0.5">
                  Rs.{total}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}