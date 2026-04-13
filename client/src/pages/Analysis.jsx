import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft, RefreshCw, Brain, Lightbulb,
  CheckCircle2, AlertTriangle, Bookmark,
} from 'lucide-react';
import toast from 'react-hot-toast';

import RiskGauge from '../components/dashboard/RiskGauge';
import RiskBreakdown from '../components/dashboard/RiskBreakdown';
import FinancialRatios from '../components/dashboard/FinancialRatios';
import StockOverview from '../components/dashboard/StockOverview';
import PriceChart from '../components/charts/PriceChart';
import RevenueChart from '../components/charts/RevenueChart';
import RatioRadar from '../components/charts/RatioRadar';
import LoadingSpinner from '../components/common/LoadingSpinner';

import {
  getStockOverview, runRiskAnalysis, getStockPrice,
  getStockFinancials, addToWatchlist,
} from '../services/api';

export default function Analysis() {
  const { ticker } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');

  const [overview, setOverview] = useState({});
  const [analysis, setAnalysis] = useState(null);
  const [priceData, setPriceData] = useState([]);
  const [financialData, setFinancialData] = useState([]);

  useEffect(() => {
    if (ticker) {
      loadAllData();
    }
  }, [ticker]);

  const loadAllData = async () => {
    setLoading(true);
    setError('');
    try {
      // Fetch all data in parallel
      const [overviewRes, priceRes, financialsRes] = await Promise.allSettled([
        getStockOverview(ticker),
        getStockPrice(ticker),
        getStockFinancials(ticker),
      ]);

      if (overviewRes.status === 'fulfilled') {
        setOverview(overviewRes.value.data || {});
      }
      if (priceRes.status === 'fulfilled') {
        setPriceData(priceRes.value.data?.prices || []);
      }
      if (financialsRes.status === 'fulfilled') {
        setFinancialData(financialsRes.value.data?.financials || []);
      }

      // Run risk analysis
      await runAnalysis();
    } catch (err) {
      setError('Failed to load stock data. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const runAnalysis = async () => {
    setAnalyzing(true);
    try {
      const res = await runRiskAnalysis(ticker);
      setAnalysis(res.data);
    } catch (err) {
      console.error('Analysis error:', err);
      toast.error('Risk analysis failed');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleAddWatchlist = async (sym, name) => {
    try {
      await addToWatchlist(sym, name);
      toast.success(`${sym} added to watchlist!`);
    } catch (err) {
      toast.error('Failed to add to watchlist');
    }
  };

  if (loading) {
    return <LoadingSpinner message={`Analyzing ${ticker}…`} fullScreen />;
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <AlertTriangle size={48} className="mx-auto text-accent-red mb-4" />
        <h2 className="text-xl font-bold text-primary-50 mb-2">Analysis Error</h2>
        <p className="text-primary-200/50 mb-6">{error}</p>
        <button onClick={loadAllData} className="btn-primary">Try Again</button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/dashboard')}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-primary-200/50 hover:text-primary-50 transition-all"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-primary-50 flex items-center gap-3">
              <Brain size={24} className="text-accent-blue" />
              Risk Analysis: <span className="text-accent-blue font-mono">{ticker}</span>
            </h1>
            <p className="text-sm text-primary-200/40 mt-0.5">AI-Powered Fundamental Risk Assessment</p>
          </div>
        </div>
        <button
          onClick={runAnalysis}
          disabled={analyzing}
          className="btn-ghost flex items-center gap-2 text-sm"
        >
          <RefreshCw size={16} className={analyzing ? 'animate-spin' : ''} />
          {analyzing ? 'Re-analyzing…' : 'Re-analyze'}
        </button>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Company Overview */}
          <StockOverview data={overview} onAddWatchlist={handleAddWatchlist} />

          {/* Price Chart */}
          <PriceChart priceData={priceData} />

          {/* Revenue Chart */}
          <RevenueChart financialData={financialData} />

          {/* Financial Ratios */}
          {analysis?.ratios && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="glass-card p-6"
            >
              <FinancialRatios ratios={analysis.ratios} />
            </motion.div>
          )}
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Risk Gauge */}
          {analysis && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-8 flex justify-center"
            >
              <RiskGauge score={analysis.riskScore || 0} />
            </motion.div>
          )}

          {/* Radar Chart */}
          {analysis?.ratios && (
            <RatioRadar ratios={analysis.ratios} />
          )}

          {/* Risk Breakdown */}
          {analysis?.factors && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card p-6"
            >
              <RiskBreakdown factors={analysis.factors} />
            </motion.div>
          )}

          {/* AI Recommendations */}
          {analysis?.recommendations && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="glass-card p-6"
            >
              <h3 className="text-lg font-semibold text-primary-50 mb-4 flex items-center gap-2">
                <Lightbulb size={18} className="text-accent-gold" />
                AI Recommendations
              </h3>
              <div className="space-y-3">
                {analysis.recommendations.map((rec, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <CheckCircle2 size={16} className="text-accent-green mt-0.5 shrink-0" />
                    <p className="text-sm text-primary-200/60 leading-relaxed">{rec}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Disclaimer */}
          <div className="glass-card p-4 border-accent-gold/10">
            <p className="text-[10px] text-primary-200/25 leading-relaxed">
              <strong className="text-primary-200/40">Disclaimer:</strong> This AI-generated analysis is for educational purposes only
              and should not be considered financial advice. Always consult a qualified financial advisor before making investment decisions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
