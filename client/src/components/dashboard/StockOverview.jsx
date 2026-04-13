import { motion } from 'framer-motion';
import {
  Building2, MapPin, Globe, Users, Calendar, TrendingUp,
  DollarSign, Briefcase, ArrowUpRight, ArrowDownRight, Star,
  Bookmark,
} from 'lucide-react';

export default function StockOverview({ data = {}, onAddWatchlist }) {
  const priceChange = data.changePercent || 0;
  const isPositive = priceChange >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent-blue/20 to-accent-purple/20 border border-accent-blue/20 flex items-center justify-center">
            <span className="text-xl font-bold font-mono text-accent-blue">
              {data.symbol?.charAt(0) || '?'}
            </span>
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-primary-50">{data.symbol || 'N/A'}</h2>
              <span className="text-xs px-2 py-0.5 rounded-md bg-white/5 text-primary-200/40 border border-white/5">
                {data.exchange || 'NYSE'}
              </span>
            </div>
            <p className="text-sm text-primary-200/60 mt-0.5">{data.name || 'Company Name'}</p>
          </div>
        </div>

        {onAddWatchlist && (
          <button
            onClick={() => onAddWatchlist(data.symbol, data.name)}
            className="p-2.5 rounded-xl bg-white/5 border border-white/[0.06] text-primary-200/40
                       hover:text-accent-gold hover:bg-accent-gold/10 hover:border-accent-gold/20 transition-all"
            title="Add to Watchlist"
          >
            <Bookmark size={18} />
          </button>
        )}
      </div>

      {/* Price */}
      <div className="flex items-end gap-4 mb-6">
        <span className="text-4xl font-bold font-mono text-primary-50">
          ${data.price ? Number(data.price).toFixed(2) : '0.00'}
        </span>
        <div className={`flex items-center gap-1 text-sm font-mono font-semibold mb-1 ${isPositive ? 'text-accent-green' : 'text-accent-red'}`}>
          {isPositive ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
          {isPositive ? '+' : ''}{priceChange.toFixed(2)}%
        </div>
      </div>

      {/* Info Grid */}
      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/[0.06]">
        {data.sector && (
          <InfoItem icon={Briefcase} label="Sector" value={data.sector} />
        )}
        {data.industry && (
          <InfoItem icon={Building2} label="Industry" value={data.industry} />
        )}
        {data.marketCap && (
          <InfoItem
            icon={DollarSign}
            label="Market Cap"
            value={formatMarketCap(data.marketCap)}
          />
        )}
        {data.employees && (
          <InfoItem icon={Users} label="Employees" value={Number(data.employees).toLocaleString()} />
        )}
        {data.country && (
          <InfoItem icon={MapPin} label="Country" value={data.country} />
        )}
        {data.dividendYield != null && (
          <InfoItem icon={TrendingUp} label="Dividend Yield" value={`${Number(data.dividendYield).toFixed(2)}%`} />
        )}
      </div>

      {/* Description */}
      {data.description && (
        <div className="mt-5 pt-4 border-t border-white/[0.06]">
          <p className="text-xs text-primary-200/40 leading-relaxed line-clamp-3">
            {data.description}
          </p>
        </div>
      )}
    </motion.div>
  );
}

function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center shrink-0">
        <Icon size={14} className="text-primary-200/40" />
      </div>
      <div className="min-w-0">
        <div className="text-[10px] uppercase tracking-wider text-primary-200/30">{label}</div>
        <div className="text-sm text-primary-50 font-medium truncate">{value}</div>
      </div>
    </div>
  );
}

function formatMarketCap(val) {
  const num = Number(val);
  if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
  return `$${num.toLocaleString()}`;
}
