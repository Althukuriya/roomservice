import { useMemo } from 'react';

export function useRoomNumber(): string {
  return useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('room') || '—';
  }, []);
}
