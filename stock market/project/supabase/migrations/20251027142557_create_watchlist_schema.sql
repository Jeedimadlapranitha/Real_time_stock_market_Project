/*
  # Stock Market Dashboard Schema

  1. New Tables
    - `watchlist`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `symbol` (text, stock ticker symbol)
      - `name` (text, company name)
      - `added_at` (timestamptz, when stock was added)
    
    - `stock_history`
      - `id` (uuid, primary key)
      - `symbol` (text, stock ticker symbol)
      - `price` (numeric, stock price)
      - `volume` (bigint, trading volume)
      - `timestamp` (timestamptz, data timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own watchlist
    - Add policies for users to read stock history data

  3. Indexes
    - Index on watchlist user_id for fast queries
    - Index on stock_history symbol and timestamp for time-series queries
*/

-- Create watchlist table
CREATE TABLE IF NOT EXISTS watchlist (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  symbol text NOT NULL,
  name text,
  added_at timestamptz DEFAULT now(),
  UNIQUE(user_id, symbol)
);

-- Create stock history table
CREATE TABLE IF NOT EXISTS stock_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  symbol text NOT NULL,
  price numeric NOT NULL,
  volume bigint,
  timestamp timestamptz DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_watchlist_user_id ON watchlist(user_id);
CREATE INDEX IF NOT EXISTS idx_stock_history_symbol_timestamp ON stock_history(symbol, timestamp DESC);

-- Enable RLS
ALTER TABLE watchlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_history ENABLE ROW LEVEL SECURITY;

-- Watchlist policies
CREATE POLICY "Users can view own watchlist"
  ON watchlist FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can add to own watchlist"
  ON watchlist FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove from own watchlist"
  ON watchlist FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Stock history policies (read-only for all authenticated users)
CREATE POLICY "Authenticated users can view stock history"
  ON stock_history FOR SELECT
  TO authenticated
  USING (true);