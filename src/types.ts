export interface MenuItem {
  category: string;
  name: string;
  price: number;
  imageUrl: string;
  available: boolean;
}

export interface ServiceItem {
  name: string;
  price: number;
  available: boolean;
}

export interface CartLine {
  name: string;
  quantity: number;
  price?: number;
}

export type SubmissionStatus = 'idle' | 'sending' | 'success' | 'error';