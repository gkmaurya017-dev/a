import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle, Info } from 'lucide-react';

/**
 * Visual breakdown of risk factors — horizontal bars with explanations
 */
export default function RiskBreakdown({ factors = [] }) {
  if (!factors.length) return null;

  const getBarColor = (score) => {
    if (score <= 25) return 'bg-accent-green';
    if (score <= 50) return 'bg-accent-gold';
    if (score <= 75) return 'bg-orange-500';
    return 'bg-accent-red';
  };

  const getIcon = (score) => {
    if (score <= 30) return <CheckCircle size={16} className="text-accent-green shrink-0" />;
    if (score <= 60) return <Info size={16} className="text-accent-gold shrink-0" />;
    return <AlertTriangle size={16} className="text-accent-red shrink-0" />;
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-primary-50 flex items-center gap-2">
        <AlertTriangle size={18} className="text-accent-gold" />
        Risk Factor Breakdown
      </h3>

      <div className="space-y-3">
        {factors.map((factor, i) => (
          <motion.div
            key={factor.name}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="group"
          >
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2">
                {getIcon(factor.score)}
                <span className="text-sm font-medium text-primary-200/70">{factor.name}</span>
              </div>
              <span className="text-sm font-mono font-bold text-primary-200/50">
                {factor.score}<span className="text-xs text-primary-200/30">/100</span>
              </span>
            </div>
            {/* Progress bar */}
            <div className="h-2 rounded-full bg-white/5 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${factor.score}%` }}
                transition={{ duration: 1, delay: i * 0.1, ease: 'easeOut' }}
                className={`h-full rounded-full ${getBarColor(factor.score)}`}
                style={{ boxShadow: `0 0 10px ${factor.score > 60 ? 'rgba(255,51,102,0.3)' : 'transparent'}` }}
              />
            </div>
            {/* Explanation */}
            {factor.explanation && (
              <p className="text-xs text-primary-200/30 mt-1 pl-6">{factor.explanation}</p>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
