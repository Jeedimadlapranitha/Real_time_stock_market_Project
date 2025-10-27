import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface StockQuote {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap: number;
  high: number;
  low: number;
  open: number;
  previousClose: number;
}

export interface WatchlistItem {
  id: string;
  user_id: string;
  symbol: string;
  name: string | null;
  added_at: string;
}

export async function fetchStockData(symbol: string): Promise<StockQuote> {
  const apiUrl = `${supabaseUrl}/functions/v1/stock-data?symbol=${symbol}`;

  const { data: { session } } = await supabase.auth.getSession();

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };

  if (session?.access_token) {
    headers['Authorization'] = `Bearer ${session.access_token}`;
  }

  const response = await fetch(apiUrl, { headers });

  if (!response.ok) {
    throw new Error('Failed to fetch stock data');
  }

  return response.json();
}

export async function getWatchlist(): Promise<WatchlistItem[]> {
  const { data, error } = await supabase
    .from('watchlist')
    .select('*')
    .order('added_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function addToWatchlist(symbol: string, name: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error('Not authenticated');

  const { error } = await supabase
    .from('watchlist')
    .insert({ user_id: user.id, symbol, name });

  if (error) throw error;
}

export async function removeFromWatchlist(id: string): Promise<void> {
  const { error } = await supabase
    .from('watchlist')
    .delete()
    .eq('id', id);

  if (error) throw error;
}
