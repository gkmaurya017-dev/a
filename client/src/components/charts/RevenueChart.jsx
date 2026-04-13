import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement,
  Title, Tooltip, Legend,
} from 'chart.js';
import { motion } from 'framer-motion';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function RevenueChart({ financialData = [], title = 'Revenue & Net Income' }) {
  if (!financialData.length) {
    return (
      <div className="glass-card p-6 flex items-center justify-center h-64">
        <p className="text-primary-200/30 text-sm">No financial data available</p>
      </div>
    );
  }

  const labels = financialData.map((d) => d.year || d.fiscalDateEnding);
  const revenue = financialData.map((d) => (d.revenue || 0) / 1e9);
  const netIncome = financialData.map((d) => (d.netIncome || 0) / 1e9);

  const data = {
    labels,
    datasets: [
      {
        label: 'Revenue ($B)',
        data: revenue,
        backgroundColor: 'rgba(0, 212, 255, 0.6)',
        hoverBackgroundColor: 'rgba(0, 212, 255, 0.8)',
        borderRadius: 6,
        borderSkipped: false,
        barPercentage: 0.6,
      },
      {
        label: 'Net Income ($B)',
        data: netIncome,
        backgroundColor: (ctx) => {
          const val = ctx.parsed?.y;
          return val >= 0 ? 'rgba(0, 255, 136, 0.6)' : 'rgba(255, 51, 102, 0.6)';
        },
        hoverBackgroundColor: (ctx) => {
          const val = ctx.parsed?.y;
          return val >= 0 ? 'rgba(0, 255, 136, 0.8)' : 'rgba(255, 51, 102, 0.8)';
        },
        borderRadius: 6,
        borderSkipped: false,
        barPercentage: 0.6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        align: 'end',
        labels: {
          color: 'rgba(136, 146, 176, 0.6)',
          font: { size: 11, family: 'Inter' },
          usePointStyle: true,
          pointStyleWidth: 8,
          padding: 16,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(10, 14, 39, 0.95)',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        titleFont: { family: 'Inter', size: 12 },
        bodyFont: { family: 'JetBrains Mono', size: 13 },
        padding: 12,
        cornerRadius: 12,
        callbacks: {
          label: (ctx) => `${ctx.dataset.label}: $${ctx.parsed.y.toFixed(2)}B`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: {
          color: 'rgba(136, 146, 176, 0.5)',
          font: { size: 10, family: 'Inter' },
        },
      },
      y: {
        grid: { color: 'rgba(255,255,255,0.03)', drawBorder: false },
        ticks: {
          color: 'rgba(136, 146, 176, 0.5)',
          font: { size: 10, family: 'JetBrains Mono' },
          callback: (val) => `$${val}B`,
        },
      },
    },
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.4 }}
      className="glass-card p-6"
    >
      <h3 className="text-lg font-semibold text-primary-50 mb-4">{title}</h3>
      <div style={{ height: 300 }}>
        <Bar data={data} options={options} />
      </div>
    </motion.div>
  );
}
