import { useState } from 'react';
import { Search, Plus } from 'lucide-react';

interface SearchBarProps {
  onSearch: (symbol: string) => void;
  onAddToWatchlist: (symbol: string) => void;
}

export function SearchBar({ onSearch, onAddToWatchlist }: SearchBarProps) {
  const [symbol, setSymbol] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (symbol.trim()) {
      onSearch(symbol.toUpperCase().trim());
      setShowAdd(true);
    }
  };

  const handleAdd = () => {
    if (symbol.trim()) {
      onAddToWatchlist(symbol.toUpperCase().trim());
      setSymbol('');
      setShowAdd(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <form onSubmit={handleSearch} className="flex gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            value={symbol}
            onChange={(e) => setSymbol(e.target.value)}
            placeholder="Enter stock symbol (e.g., AAPL, MSFT, GOOGL)"
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          />
        </div>
        <button
          type="submit"
          className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium"
        >
          Search
        </button>
        {showAdd && (
          <button
            type="button"
            onClick={handleAdd}
            className="px-6 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors font-medium flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add to Watchlist
          </button>
        )}
      </form>
    </div>
  );
}
