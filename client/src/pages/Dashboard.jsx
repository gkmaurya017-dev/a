import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity, Clock, TrendingUp, Search, ArrowRight,
  BarChart3, Brain, Shield,
} from 'lucide-react';
import StockSearch from '../components/dashboard/StockSearch';
import Card from '../components/common/Card';
import { getAnalysisHistory } from '../services/api';
import { useAuth } from '../components/auth/AuthProvider';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [recentAnalyses, setRecentAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const res = await getAnalysisHistory();
      setRecentAnalyses(res.data?.assessments || []);
    } catch (err) {
      console.log('No history yet');
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (score) => {
    if (score <= 25) return 'text-accent-green';
    if (score <= 50) return 'text-accent-gold';
    if (score <= 75) return 'text-orange-400';
    return 'text-accent-red';
  };

  const getRiskBadge = (cls) => {
    const map = {
      Low: 'badge-low',
      Medium: 'badge-medium',
      High: 'badge-high',
      Critical: 'badge-critical',
    };
    return map[cls] || 'badge-medium';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10"
      >
        <h1 className="text-3xl font-bold text-primary-50">
          Welcome back, <span className="text-accent-blue">{user?.displayName || user?.email?.split('@')[0] || 'Analyst'}</span>
        </h1>
        <p className="text-primary-200/40 mt-1">Search any stock to run an AI-powered fundamental risk assessment</p>
      </motion.div>

      {/* Search */}
      <div className="mb-12 relative">
        <StockSearch onAnalyze={(ticker) => navigate(`/analysis/${ticker}`)} />
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        <Card delay={0.1} className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-accent-blue/10 flex items-center justify-center">
            <BarChart3 size={22} className="text-accent-blue" />
          </div>
          <div>
            <div className="stat-value text-2xl">{recentAnalyses.length}</div>
            <div className="stat-label">Analyses Run</div>
          </div>
        </Card>
        <Card delay={0.2} className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-accent-green/10 flex items-center justify-center">
            <Brain size={22} className="text-accent-green" />
          </div>
          <div>
            <div className="stat-value text-2xl">15+</div>
            <div className="stat-label">Financial Ratios</div>
          </div>
        </Card>
        <Card delay={0.3} className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-accent-purple/10 flex items-center justify-center">
            <Shield size={22} className="text-accent-purple" />
          </div>
          <div>
            <div className="stat-value text-2xl">AI/ML</div>
            <div className="stat-label">Risk Engine</div>
          </div>
        </Card>
      </div>

      {/* Recent Analyses */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title flex items-center gap-2">
            <Clock size={20} className="text-accent-blue" />
            Recent Analyses
          </h2>
          {recentAnalyses.length > 0 && (
            <button
              onClick={() => navigate('/history')}
              className="text-sm text-accent-blue hover:text-accent-blue/80 flex items-center gap-1 transition-colors"
            >
              View All <ArrowRight size={14} />
            </button>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="glass-card p-6 h-32 shimmer rounded-2xl" />
            ))}
          </div>
        ) : recentAnalyses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentAnalyses.slice(0, 6).map((a, i) => (
              <motion.div
                key={a.id || i}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => navigate(`/analysis/${a.ticker}`)}
                className="glass-card-hover p-5 cursor-pointer"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono font-bold text-accent-blue text-lg">{a.ticker}</span>
                  <span className={getRiskBadge(a.risk_class)}>{a.risk_class}</span>
                </div>
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-xs text-primary-200/30 truncate max-w-[160px]">{a.company_name}</p>
                    <p className="text-xs text-primary-200/20 mt-1">
                      {new Date(a.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`font-mono text-2xl font-bold ${getRiskColor(a.risk_score)}`}>
                    {a.risk_score}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <Card className="text-center py-12">
            <Search size={40} className="mx-auto text-primary-200/20 mb-4" />
            <h3 className="text-lg font-semibold text-primary-200/50 mb-2">No analyses yet</h3>
            <p className="text-sm text-primary-200/30">Search for a stock above to run your first AI risk assessment</p>
          </Card>
        )}
      </div>
    </div>
  );
}
