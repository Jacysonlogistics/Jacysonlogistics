import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://gxzktazmjchdlkhnqvox.supabase.co';
const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_WJpX35hUo8ZoAluQdyLD8A_cslhvjBi';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

export type CarStatus = 'Available' | 'On Trip' | 'Maintenance';

export const CAR_STATUSES: CarStatus[] = ['Available', 'On Trip', 'Maintenance'];

export interface FleetCar {
  id: string | number;
  name: string;
  plate_number: string;
  driver_name: string;
  driver_phone: string;
  price_per_day: number | string;
  image_url: string | null;
  status: CarStatus | string;
  created_at: string;
}

export interface FleetCarPayload {
  name: string;
  plate_number: string;
  driver_name: string;
  driver_phone: string;
  price_per_day: number;
  image_url: string | null;
  status: CarStatus;
}

export function formatPricePerDay(value: number | string | null | undefined): string {
  const num = typeof value === 'number' ? value : Number(String(value ?? '').replace(/[^\d.]/g, ''));
  if (!Number.isFinite(num) || num <= 0) {
    return 'Price on request';
  }
  return `₦${num.toLocaleString('en-NG')}/day`;
}

export function isValidImageUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('/');
}

export function getSafeErrorMessage(err: unknown): string {
  if (err && typeof err === 'object' && 'message' in err && typeof err.message === 'string') {
    return err.message;
  }
  return 'Unable to reach the Supabase database. Please check your connection and try again.';
}
