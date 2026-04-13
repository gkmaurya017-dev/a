import { Radar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  RadialLinearScale, PointElement, LineElement,
  Filler, Tooltip, Legend,
} from 'chart.js';
import { motion } from 'framer-motion';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

export default function RatioRadar({ ratios = {}, title = 'Financial Health Radar' }) {
  // Normalize ratios to 0-100 scale for radar display
  const normalizeRatio = (value, benchmarkGood, benchmarkBad, inverse = false) => {
    if (value == null || isNaN(value)) return 50;
    if (inverse) {
      if (value <= benchmarkGood) return 90;
      if (value >= benchmarkBad) return 10;
      return 90 - ((value - benchmarkGood) / (benchmarkBad - benchmarkGood)) * 80;
    }
    if (value >= benchmarkGood) return 90;
    if (value <= benchmarkBad) return 10;
    return 10 + ((value - benchmarkBad) / (benchmarkGood - benchmarkBad)) * 80;
  };

  const dimensions = [
    { label: 'Profitability', value: normalizeRatio(ratios.roe, 15, 0) },
    { label: 'Liquidity', value: normalizeRatio(ratios.currentRatio, 2, 0.5) },
    { label: 'Solvency', value: normalizeRatio(ratios.debtToEquity, 0.5, 3, true) },
    { label: 'Valuation', value: normalizeRatio(ratios.peRatio, 15, 40, true) },
    { label: 'Efficiency', value: normalizeRatio(ratios.roa, 10, 0) },
    { label: 'Growth', value: normalizeRatio(ratios.revenueGrowth, 15, -5) },
  ];

  const data = {
    labels: dimensions.map((d) => d.label),
    datasets: [
      {
        label: 'Company',
        data: dimensions.map((d) => Math.max(0, Math.min(100, d.value))),
        backgroundColor: 'rgba(0, 212, 255, 0.15)',
        borderColor: 'rgba(0, 212, 255, 0.8)',
        borderWidth: 2,
        pointBackgroundColor: '#00d4ff',
        pointBorderColor: '#fff',
        pointBorderWidth: 1,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
      {
        label: 'Industry Average',
        data: [60, 60, 60, 60, 60, 60],
        backgroundColor: 'rgba(168, 85, 247, 0.08)',
        borderColor: 'rgba(168, 85, 247, 0.4)',
        borderWidth: 1,
        borderDash: [5, 5],
        pointRadius: 0,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: 'rgba(136, 146, 176, 0.6)',
          font: { size: 11, family: 'Inter' },
          usePointStyle: true,
          padding: 16,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(10, 14, 39, 0.95)',
        bodyFont: { family: 'JetBrains Mono', size: 12 },
        padding: 12,
        cornerRadius: 12,
      },
    },
    scales: {
      r: {
        angleLines: { color: 'rgba(255,255,255,0.05)' },
        grid: { color: 'rgba(255,255,255,0.05)' },
        pointLabels: {
          color: 'rgba(136, 146, 176, 0.6)',
          font: { size: 11, family: 'Inter' },
        },
        ticks: {
          display: false,
          stepSize: 20,
        },
        suggestedMin: 0,
        suggestedMax: 100,
      },
    },
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.5 }}
      className="glass-card p-6"
    >
      <h3 className="text-lg font-semibold text-primary-50 mb-4">{title}</h3>
      <div style={{ height: 320 }}>
        <Radar data={data} options={options} />
      </div>
    </motion.div>
  );
}
