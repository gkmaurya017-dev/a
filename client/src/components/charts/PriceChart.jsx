import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  Title, Tooltip, Legend, Filler,
} from 'chart.js';
import { motion } from 'framer-motion';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export default function PriceChart({ priceData = [], title = 'Stock Price History' }) {
  if (!priceData.length) {
    return (
      <div className="glass-card p-6 flex items-center justify-center h-64">
        <p className="text-primary-200/30 text-sm">No price data available</p>
      </div>
    );
  }

  const labels = priceData.map((d) => d.date);
  const prices = priceData.map((d) => d.close);

  const isPositive = prices.length >= 2 && prices[prices.length - 1] >= prices[0];

  const data = {
    labels,
    datasets: [
      {
        label: 'Close Price',
        data: prices,
        borderColor: isPositive ? '#00ff88' : '#ff3366',
        backgroundColor: (ctx) => {
          const gradient = ctx.chart.ctx.createLinearGradient(0, 0, 0, 300);
          if (isPositive) {
            gradient.addColorStop(0, 'rgba(0, 255, 136, 0.15)');
            gradient.addColorStop(1, 'rgba(0, 255, 136, 0)');
          } else {
            gradient.addColorStop(0, 'rgba(255, 51, 102, 0.15)');
            gradient.addColorStop(1, 'rgba(255, 51, 102, 0)');
          }
          return gradient;
        },
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 6,
        pointHoverBackgroundColor: isPositive ? '#00ff88' : '#ff3366',
        pointHoverBorderColor: '#fff',
        pointHoverBorderWidth: 2,
        borderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      intersect: false,
      mode: 'index',
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(10, 14, 39, 0.95)',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        titleFont: { family: 'Inter', size: 12 },
        bodyFont: { family: 'JetBrains Mono', size: 13 },
        padding: 12,
        cornerRadius: 12,
        callbacks: {
          label: (ctx) => `$${ctx.parsed.y.toFixed(2)}`,
        },
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(255,255,255,0.03)', drawBorder: false },
        ticks: {
          color: 'rgba(136, 146, 176, 0.5)',
          font: { size: 10, family: 'Inter' },
          maxTicksLimit: 8,
        },
      },
      y: {
        grid: { color: 'rgba(255,255,255,0.03)', drawBorder: false },
        ticks: {
          color: 'rgba(136, 146, 176, 0.5)',
          font: { size: 10, family: 'JetBrains Mono' },
          callback: (val) => `$${val}`,
        },
      },
    },
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.3 }}
      className="glass-card p-6"
    >
      <h3 className="text-lg font-semibold text-primary-50 mb-4">{title}</h3>
      <div style={{ height: 300 }}>
        <Line data={data} options={options} />
      </div>
    </motion.div>
  );
}
