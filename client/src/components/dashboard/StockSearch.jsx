import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, TrendingUp, Loader2, ArrowRight } from 'lucide-react';
import { searchStocks } from '../../services/api';

export default function StockSearch({ onAnalyze }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const wrapperRef = useRef(null);
  const debounceRef = useRef(null);

  // Popular tickers for quick access
  const popularTickers = [
    { symbol: 'AAPL', name: 'Apple Inc.' },
    { symbol: 'MSFT', name: 'Microsoft Corp.' },
    { symbol: 'GOOGL', name: 'Alphabet Inc.' },
    { symbol: 'AMZN', name: 'Amazon.com Inc.' },
    { symbol: 'TSLA', name: 'Tesla Inc.' },
    { symbol: 'NVDA', name: 'NVIDIA Corp.' },
    { symbol: 'META', name: 'Meta Platforms' },
    { symbol: 'JPM', name: 'JPMorgan Chase' },
  ];

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await searchStocks(query);
        setResults(res.data?.results || []);
        setShowResults(true);
      } catch (err) {
        console.error('Search error:', err);
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => clearTimeout(debounceRef.current);
  }, [query]);

  const handleSelect = (ticker) => {
    setQuery('');
    setShowResults(false);
    if (onAnalyze) {
      onAnalyze(ticker);
    } else {
      navigate(`/analysis/${ticker}`);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      handleSelect(query.trim().toUpperCase());
    }
  };

  return (
    <div ref={wrapperRef} className="w-full max-w-2xl mx-auto">
      {/* Search Input */}
      <form onSubmit={handleSubmit}>
        <div className="relative group">
          <Search
            size={20}
            className="absolute left-5 top-1/2 -translate-y-1/2 text-primary-200/30 group-focus-within:text-accent-blue transition-colors"
          />
          <input
            ref={inputRef}
            id="stock-search-input"
            type="text"
            placeholder="Search stock ticker or company name (e.g., AAPL, Microsoft)…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setShowResults(true)}
            className="w-full bg-navy-800/60 border border-white/10 rounded-2xl pl-14 pr-14 py-4
                       text-primary-50 text-base placeholder-primary-200/25
                       focus:outline-none focus:border-accent-blue/50 focus:ring-2 focus:ring-accent-blue/20
                       transition-all duration-300 shadow-lg shadow-black/20"
          />
          {loading ? (
            <Loader2
              size={20}
              className="absolute right-5 top-1/2 -translate-y-1/2 text-accent-blue animate-spin"
            />
          ) : query.trim() ? (
            <button
              type="submit"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-xl bg-accent-blue/20 text-accent-blue hover:bg-accent-blue/30 transition-colors"
            >
              <ArrowRight size={16} />
            </button>
          ) : null}
        </div>
      </form>

      {/* Dropdown Results */}
      <AnimatePresence>
        {showResults && (results.length > 0 || (!loading && query.trim())) && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute left-0 right-0 mt-2 glass-card max-h-80 overflow-y-auto z-50"
            style={{ maxWidth: '42rem', margin: '8px auto 0' }}
          >
            {results.length > 0 ? results.map((item, i) => (
              <button
                key={item.symbol || i}
                onClick={() => handleSelect(item.symbol)}
                className="w-full flex items-center gap-4 px-5 py-3.5 hover:bg-white/5 transition-colors text-left border-b border-white/[0.04] last:border-0"
              >
                <div className="w-10 h-10 rounded-xl bg-accent-blue/10 flex items-center justify-center shrink-0">
                  <TrendingUp size={18} className="text-accent-blue" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-accent-blue text-sm">{item.symbol}</span>
                    <span className="text-xs text-primary-200/30">{item.type || 'Equity'}</span>
                  </div>
                  <p className="text-sm text-primary-200/60 truncate">{item.name}</p>
                </div>
                <ArrowRight size={14} className="text-primary-200/20" />
              </button>
            )) : (
              <div className="px-5 py-8 text-center text-primary-200/40 text-sm">
                No results found for "{query}"
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Popular Tickers */}
      {!query.trim() && (
        <div className="mt-4 flex flex-wrap gap-2 justify-center">
          {popularTickers.map((t) => (
            <button
              key={t.symbol}
              onClick={() => handleSelect(t.symbol)}
              className="px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.06] text-xs font-mono
                         text-primary-200/50 hover:text-accent-blue hover:border-accent-blue/30 hover:bg-accent-blue/5
                         transition-all duration-200"
            >
              {t.symbol}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
