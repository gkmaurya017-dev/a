import { motion } from 'framer-motion';
import {
  TrendingUp, TrendingDown, DollarSign, Percent, BarChart2,
  ArrowUpRight, ArrowDownRight, Scale, Wallet, PiggyBank,
} from 'lucide-react';

/**
 * Financial ratios displayed in a beautiful grid with color coding
 */
export default function FinancialRatios({ ratios = {} }) {
  const ratioCards = [
    {
      label: 'P/E Ratio',
      value: ratios.peRatio,
      icon: DollarSign,
      benchmark: { low: 15, mid: 25 },
      description: 'Price-to-Earnings',
      format: (v) => v?.toFixed(2),
      inverse: true, // lower is better
    },
    {
      label: 'Debt/Equity',
      value: ratios.debtToEquity,
      icon: Scale,
      benchmark: { low: 0.5, mid: 1.5 },
      description: 'Leverage ratio',
      format: (v) => v?.toFixed(2),
      inverse: true,
    },
    {
      label: 'ROE',
      value: ratios.roe,
      icon: Percent,
      benchmark: { low: 10, mid: 15 },
      description: 'Return on Equity',
      format: (v) => `${v?.toFixed(1)}%`,
      inverse: false,
    },
    {
      label: 'ROA',
      value: ratios.roa,
      icon: BarChart2,
      benchmark: { low: 5, mid: 10 },
      description: 'Return on Assets',
      format: (v) => `${v?.toFixed(1)}%`,
      inverse: false,
    },
    {
      label: 'Current Ratio',
      value: ratios.currentRatio,
      icon: Wallet,
      benchmark: { low: 1, mid: 2 },
      description: 'Liquidity measure',
      format: (v) => v?.toFixed(2),
      inverse: false,
    },
    {
      label: 'Profit Margin',
      value: ratios.profitMargin,
      icon: PiggyBank,
      benchmark: { low: 10, mid: 20 },
      description: 'Net profit margin %',
      format: (v) => `${v?.toFixed(1)}%`,
      inverse: false,
    },
    {
      label: 'EPS',
      value: ratios.eps,
      icon: DollarSign,
      benchmark: { low: 2, mid: 5 },
      description: 'Earnings Per Share',
      format: (v) => `$${v?.toFixed(2)}`,
      inverse: false,
    },
    {
      label: 'Revenue Growth',
      value: ratios.revenueGrowth,
      icon: TrendingUp,
      benchmark: { low: 5, mid: 15 },
      description: 'Year-over-year',
      format: (v) => `${v?.toFixed(1)}%`,
      inverse: false,
    },
  ];

  const getQualityColor = (card) => {
    const val = card.value;
    if (val == null || isNaN(val)) return { color: 'text-primary-200/40', bg: 'bg-white/5' };

    const { low, mid } = card.benchmark;

    if (card.inverse) {
      if (val < 0) return { color: 'text-accent-red', bg: 'bg-accent-red/10' };
      if (val <= low) return { color: 'text-accent-green', bg: 'bg-accent-green/10' };
      if (val <= mid) return { color: 'text-accent-gold', bg: 'bg-accent-gold/10' };
      return { color: 'text-accent-red', bg: 'bg-accent-red/10' };
    } else {
      if (val >= mid) return { color: 'text-accent-green', bg: 'bg-accent-green/10' };
      if (val >= low) return { color: 'text-accent-gold', bg: 'bg-accent-gold/10' };
      return { color: 'text-accent-red', bg: 'bg-accent-red/10' };
    }
  };

  return (
    <div>
      <h3 className="text-lg font-semibold text-primary-50 mb-4 flex items-center gap-2">
        <BarChart2 size={18} className="text-accent-blue" />
        Key Financial Ratios
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {ratioCards.map((card, i) => {
          const quality = getQualityColor(card);
          const Icon = card.icon;

          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card p-4 group hover:border-white/10 transition-all"
            >
              <div className="flex items-center gap-2 mb-3">
                <div className={`w-8 h-8 rounded-lg ${quality.bg} flex items-center justify-center`}>
                  <Icon size={14} className={quality.color} />
                </div>
              </div>
              <div className={`font-mono text-xl font-bold ${quality.color}`}>
                {card.value != null && !isNaN(card.value) ? card.format(card.value) : 'N/A'}
              </div>
              <div className="text-xs text-primary-200/50 mt-1 font-medium">{card.label}</div>
              <div className="text-[10px] text-primary-200/25 mt-0.5">{card.description}</div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
