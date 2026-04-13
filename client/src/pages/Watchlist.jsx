import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bookmark, Trash2, TrendingUp, TrendingDown,
  Plus, ExternalLink, Search,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Card from '../components/common/Card';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { getWatchlist, removeFromWatchlist, addToWatchlist } from '../services/api';

export default function Watchlist() {
  const navigate = useNavigate();
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addTicker, setAddTicker] = useState('');

  useEffect(() => {
    loadWatchlist();
  }, []);

  const loadWatchlist = async () => {
    try {
      const res = await getWatchlist();
      setWatchlist(res.data?.watchlist || []);
    } catch (err) {
      console.log('Watchlist error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (id, ticker) => {
    try {
      await removeFromWatchlist(id);
      setWatchlist((prev) => prev.filter((w) => w.id !== id));
      toast.success(`${ticker} removed from watchlist`);
    } catch (err) {
      toast.error('Failed to remove');
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!addTicker.trim()) return;
    try {
      await addToWatchlist(addTicker.trim().toUpperCase(), '');
      setAddTicker('');
      loadWatchlist();
      toast.success(`${addTicker.toUpperCase()} added!`);
    } catch (err) {
      toast.error('Failed to add');
    }
  };

  if (loading) return <LoadingSpinner message="Loading watchlist…" />;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-8"
      >
        <div>
          <h1 className="section-title flex items-center gap-2">
            <Bookmark size={22} className="text-accent-gold" />
            Watchlist
          </h1>
          <p className="section-subtitle">Track your favorite stocks</p>
        </div>

        {/* Quick Add */}
        <form onSubmit={handleAdd} className="flex items-center gap-2">
          <input
            type="text"
            value={addTicker}
            onChange={(e) => setAddTicker(e.target.value)}
            placeholder="Add ticker…"
            className="glass-input w-36 text-sm py-2"
          />
          <button type="submit" className="btn-primary py-2 px-4">
            <Plus size={16} />
          </button>
        </form>
      </motion.div>

      {/* Watchlist Grid */}
      {watchlist.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {watchlist.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: i * 0.05 }}
                className="glass-card-hover p-5 group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div
                    className="cursor-pointer"
                    onClick={() => navigate(`/analysis/${item.ticker}`)}
                  >
                    <span className="font-mono text-lg font-bold text-accent-blue hover:text-accent-blue/80 transition-colors">
                      {item.ticker}
                    </span>
                    {item.company_name && (
                      <p className="text-xs text-primary-200/40 mt-0.5 truncate max-w-[180px]">
                        {item.company_name}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => handleRemove(item.id, item.ticker)}
                    className="p-1.5 rounded-lg text-primary-200/20 hover:text-accent-red hover:bg-accent-red/10 transition-all opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-primary-200/20">
                    Added {new Date(item.created_at || item.addedAt).toLocaleDateString()}
                  </span>
                  <button
                    onClick={() => navigate(`/analysis/${item.ticker}`)}
                    className="text-xs text-accent-blue/60 hover:text-accent-blue flex items-center gap-1 transition-colors"
                  >
                    Analyze <ExternalLink size={10} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <Card className="text-center py-16">
          <Bookmark size={48} className="mx-auto text-primary-200/15 mb-4" />
          <h3 className="text-lg font-semibold text-primary-200/50 mb-2">Watchlist is empty</h3>
          <p className="text-sm text-primary-200/30 mb-6">
            Add stocks to your watchlist to keep track of companies you're interested in
          </p>
          <button
            onClick={() => navigate('/dashboard')}
            className="btn-primary"
          >
            <Search size={16} className="mr-2" />
            Search Stocks
          </button>
        </Card>
      )}
    </div>
  );
}
