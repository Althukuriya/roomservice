import type { MenuItem, ServiceItem } from '../types';

const APPS_SCRIPT_URL = import.meta.env.VITE_APPS_SCRIPT_URL || '';

export class ApiError extends Error {}

function assertConfigured() {
  if (!APPS_SCRIPT_URL) {
    throw new ApiError(
      'Backend not configured. Set VITE_APPS_SCRIPT_URL in your .env file to your deployed Apps Script Web App URL.'
    );
  }
}

export async function fetchMenu(): Promise<MenuItem[]> {
  assertConfigured();

  const response = await fetch(`${APPS_SCRIPT_URL}?action=getMenu`, {
    method: 'GET',
  });

  if (!response.ok) {
    throw new ApiError(`Failed to load menu (${response.status})`);
  }

  const data = await response.json();

  if (!data.success) {
    throw new ApiError(data.error || 'Failed to load menu');
  }

  return (data.menu || []) as MenuItem[];
}

export async function fetchServices(): Promise<ServiceItem[]> {
  assertConfigured();

  const response = await fetch(`${APPS_SCRIPT_URL}?action=getServices`, {
    method: 'GET',
  });

  if (!response.ok) {
    throw new ApiError(`Failed to load services (${response.status})`);
  }

  const data = await response.json();

  if (!data.success) {
    throw new ApiError(data.error || 'Failed to load services');
  }

  return (data.services || []) as ServiceItem[];
}

interface SubmitOrderPayload {
  room: string;
  type: 'Service' | 'Food';
  items: string;
  total: string;
  notes?: string;
}

export async function submitOrder(payload: SubmitOrderPayload): Promise<void> {
  assertConfigured();

  const response = await fetch(APPS_SCRIPT_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify({ action: 'submitOrder', ...payload }),
  });

  if (!response.ok) {
    throw new ApiError(`Failed to send request (${response.status})`);
  }

  const data = await response.json();

  if (!data.success) {
    throw new ApiError(data.error || 'Failed to send request');
  }
}