import { useEffect, useState } from 'react';
import { supabase, fetchStockData, getWatchlist, addToWatchlist, removeFromWatchlist, StockQuote, WatchlistItem } from './lib/supabase';
import { Auth } from './components/Auth';
import { SearchBar } from './components/SearchBar';
import { StockCard } from './components/StockCard';
import { StockChart } from './components/StockChart';
import { TrendingUp, LogOut, RefreshCw } from 'lucide-react';

function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [stockData, setStockData] = useState<{ [key: string]: StockQuote }>({});
  const [searchedStock, setSearchedStock] = useState<StockQuote | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      (async () => {
        setUser(session?.user ?? null);
      })();
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      loadWatchlist();
    }
  }, [user]);

  const loadWatchlist = async () => {
    try {
      const items = await getWatchlist();
      setWatchlist(items);

      const data: { [key: string]: StockQuote } = {};
      for (const item of items) {
        try {
          const quote = await fetchStockData(item.symbol);
          data[item.symbol] = quote;
        } catch (err) {
          console.error(`Failed to fetch ${item.symbol}:`, err);
        }
      }
      setStockData(data);
    } catch (err) {
      console.error('Failed to load watchlist:', err);
    }
  };

  const handleSearch = async (symbol: string) => {
    try {
      const quote = await fetchStockData(symbol);
      setSearchedStock(quote);
    } catch (err) {
      console.error('Failed to search stock:', err);
      alert('Failed to fetch stock data. Please try again.');
    }
  };

  const handleAddToWatchlist = async (symbol: string) => {
    try {
      await addToWatchlist(symbol, symbol);
      await loadWatchlist();
      setSearchedStock(null);
      alert(`${symbol} added to watchlist!`);
    } catch (err: any) {
      if (err.message.includes('duplicate')) {
        alert('Stock is already in your watchlist');
      } else {
        console.error('Failed to add to watchlist:', err);
        alert('Failed to add to watchlist. Please try again.');
      }
    }
  };

  const handleRemoveFromWatchlist = async (id: string) => {
    try {
      await removeFromWatchlist(id);
      await loadWatchlist();
    } catch (err) {
      console.error('Failed to remove from watchlist:', err);
      alert('Failed to remove from watchlist. Please try again.');
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadWatchlist();
    setRefreshing(false);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setWatchlist([]);
    setStockData({});
    setSearchedStock(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Auth onAuthSuccess={() => {}} />;
  }

  const watchlistStocks = Object.values(stockData);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100">
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <TrendingUp className="w-8 h-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-800 ml-3">Real-Time Stock Dashboard</h1>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                Refresh
              </button>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-8">
          <SearchBar onSearch={handleSearch} onAddToWatchlist={handleAddToWatchlist} />

          {searchedStock && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Search Result</h2>
              <StockCard stock={searchedStock} />
            </div>
          )}

          {watchlistStocks.length > 0 && (
            <>
              <StockChart stocks={watchlistStocks} />

              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-4">My Watchlist</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {watchlist.map((item) => {
                    const stock = stockData[item.symbol];
                    return stock ? (
                      <StockCard
                        key={item.id}
                        stock={stock}
                        onRemove={() => handleRemoveFromWatchlist(item.id)}
                      />
                    ) : null;
                  })}
                </div>
              </div>
            </>
          )}

          {watchlistStocks.length === 0 && !searchedStock && (
            <div className="bg-white rounded-lg shadow-md p-12 text-center">
              <TrendingUp className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Your watchlist is empty</h3>
              <p className="text-gray-600">Search for stocks above and add them to your watchlist to get started!</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
