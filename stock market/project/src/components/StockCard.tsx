import { TrendingUp, TrendingDown } from 'lucide-react';
import { StockQuote } from '../lib/supabase';

interface StockCardProps {
  stock: StockQuote;
  onRemove?: () => void;
}

export function StockCard({ stock, onRemove }: StockCardProps) {
  const isPositive = stock.change >= 0;

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-800">{stock.symbol}</h3>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            ${stock.price.toFixed(2)}
          </p>
        </div>
        <div className={`flex items-center ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
          {isPositive ? <TrendingUp className="w-6 h-6" /> : <TrendingDown className="w-6 h-6" />}
          <span className="ml-2 text-lg font-semibold">
            {isPositive ? '+' : ''}{stock.changePercent.toFixed(2)}%
          </span>
        </div>
      </div>

      <div className={`text-lg font-medium mb-4 ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
        {isPositive ? '+' : ''}{stock.change.toFixed(2)} ({isPositive ? '+' : ''}{stock.changePercent.toFixed(2)}%)
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <p className="text-gray-500">Open</p>
          <p className="font-semibold text-gray-800">${stock.open.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-gray-500">Previous Close</p>
          <p className="font-semibold text-gray-800">${stock.previousClose.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-gray-500">High</p>
          <p className="font-semibold text-gray-800">${stock.high.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-gray-500">Low</p>
          <p className="font-semibold text-gray-800">${stock.low.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-gray-500">Volume</p>
          <p className="font-semibold text-gray-800">{(stock.volume / 1000000).toFixed(2)}M</p>
        </div>
        {stock.marketCap > 0 && (
          <div>
            <p className="text-gray-500">Market Cap</p>
            <p className="font-semibold text-gray-800">${(stock.marketCap / 1000000000).toFixed(2)}B</p>
          </div>
        )}
      </div>

      {onRemove && (
        <button
          onClick={onRemove}
          className="mt-4 w-full py-2 px-4 bg-red-50 text-red-600 rounded-md hover:bg-red-100 transition-colors font-medium"
        >
          Remove from Watchlist
        </button>
      )}
    </div>
  );
}
