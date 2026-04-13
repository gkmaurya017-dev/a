import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

/**
 * Animated SVG circular risk gauge showing 0-100 score.
 * Color transitions: green (0-25) → gold (26-50) → orange (51-75) → red (76-100)
 */
export default function RiskGauge({ score = 0, size = 220, label = 'Risk Score' }) {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedScore(score), 200);
    return () => clearTimeout(timer);
  }, [score]);

  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = (animatedScore / 100) * circumference;
  const dashOffset = circumference - progress;

  // Color based on score
  const getColor = (s) => {
    if (s <= 25) return { main: '#00ff88', glow: 'rgba(0,255,136,0.3)', label: 'Low Risk' };
    if (s <= 50) return { main: '#ffd700', glow: 'rgba(255,215,0,0.3)', label: 'Medium Risk' };
    if (s <= 75) return { main: '#ff8c00', glow: 'rgba(255,140,0,0.3)', label: 'High Risk' };
    return { main: '#ff3366', glow: 'rgba(255,51,102,0.3)', label: 'Critical Risk' };
  };

  const color = getColor(animatedScore);

  const getBadgeClass = (s) => {
    if (s <= 25) return 'badge-low';
    if (s <= 50) return 'badge-medium';
    if (s <= 75) return 'badge-high';
    return 'badge-critical';
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, type: 'spring' }}
      className="flex flex-col items-center gap-4"
    >
      <div className="relative" style={{ width: size, height: size }}>
        {/* Glow effect */}
        <div
          className="absolute inset-0 rounded-full blur-2xl opacity-30 transition-all duration-1000"
          style={{ background: `radial-gradient(circle, ${color.glow}, transparent 70%)` }}
        />

        <svg width={size} height={size} className="transform -rotate-90">
          {/* Background ring */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.05)"
            strokeWidth={strokeWidth}
          />
          {/* Tick marks */}
          {Array.from({ length: 40 }).map((_, i) => {
            const angle = (i / 40) * 360;
            const tickLength = i % 5 === 0 ? 8 : 4;
            const r1 = radius - strokeWidth / 2 - 4;
            const r2 = r1 - tickLength;
            const x1 = size / 2 + r1 * Math.cos((angle * Math.PI) / 180);
            const y1 = size / 2 + r1 * Math.sin((angle * Math.PI) / 180);
            const x2 = size / 2 + r2 * Math.cos((angle * Math.PI) / 180);
            const y2 = size / 2 + r2 * Math.sin((angle * Math.PI) / 180);
            return (
              <line
                key={i}
                x1={x1} y1={y1} x2={x2} y2={y2}
                stroke="rgba(255,255,255,0.08)"
                strokeWidth={i % 5 === 0 ? 1.5 : 0.5}
              />
            );
          })}
          {/* Progress ring */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color.main}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
            className="risk-gauge-ring"
            style={{
              filter: `drop-shadow(0 0 8px ${color.glow})`,
            }}
          />
        </svg>

        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            key={animatedScore}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="font-mono text-5xl font-bold tracking-tight"
            style={{ color: color.main }}
          >
            {animatedScore}
          </motion.span>
          <span className="text-xs text-primary-200/40 uppercase tracking-wider mt-1">{label}</span>
        </div>
      </div>

      {/* Badge */}
      <span className={getBadgeClass(animatedScore)}>
        {color.label}
      </span>
    </motion.div>
  );
}
