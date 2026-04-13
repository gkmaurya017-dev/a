import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Clock, TrendingUp, ArrowRight, Search, Trash2,
  ChevronLeft, ChevronRight,
} from 'lucide-react';
import Card from '../components/common/Card';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { getAnalysisHistory } from '../services/api';

export default function History() {
  const navigate = useNavigate();
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const res = await getAnalysisHistory();
      setAssessments(res.data?.assessments || []);
    } catch (err) {
      console.error('Failed to load history:', err);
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

  const getRiskBg = (score) => {
    if (score <= 25) return 'bg-accent-green/10';
    if (score <= 50) return 'bg-accent-gold/10';
    if (score <= 75) return 'bg-orange-400/10';
    return 'bg-accent-red/10';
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

  if (loading) return <LoadingSpinner message="Loading history…" />;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="section-title flex items-center gap-2">
          <Clock size={22} className="text-accent-blue" />
          Analysis History
        </h1>
        <p className="section-subtitle">All your past risk assessments</p>
      </motion.div>

      {/* Table */}
      {assessments.length > 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass-card overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  <th className="text-left text-xs uppercase tracking-wider text-primary-200/30 px-6 py-4 font-medium">Ticker</th>
                  <th className="text-left text-xs uppercase tracking-wider text-primary-200/30 px-6 py-4 font-medium">Company</th>
                  <th className="text-center text-xs uppercase tracking-wider text-primary-200/30 px-6 py-4 font-medium">Risk Score</th>
                  <th className="text-center text-xs uppercase tracking-wider text-primary-200/30 px-6 py-4 font-medium">Classification</th>
                  <th className="text-left text-xs uppercase tracking-wider text-primary-200/30 px-6 py-4 font-medium">Date</th>
                  <th className="text-right text-xs uppercase tracking-wider text-primary-200/30 px-6 py-4 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {assessments.map((a, i) => (
                  <motion.tr
                    key={a.id || i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors cursor-pointer"
                    onClick={() => navigate(`/analysis/${a.ticker}`)}
                  >
                    <td className="px-6 py-4">
                      <span className="font-mono font-bold text-accent-blue">{a.ticker}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-primary-200/60 truncate block max-w-[200px]">
                        {a.company_name || '-'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="inline-flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-lg ${getRiskBg(a.risk_score)} flex items-center justify-center`}>
                          <span className={`font-mono text-sm font-bold ${getRiskColor(a.risk_score)}`}>
                            {a.risk_score}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={getRiskBadge(a.risk_class)}>{a.risk_class}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs text-primary-200/30">
                        {new Date(a.created_at).toLocaleDateString('en-US', {
                          year: 'numeric', month: 'short', day: 'numeric',
                          hour: '2-digit', minute: '2-digit',
                        })}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="p-2 rounded-lg text-primary-200/30 hover:text-accent-blue hover:bg-accent-blue/10 transition-all">
                        <ArrowRight size={14} />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      ) : (
        <Card className="text-center py-16">
          <Clock size={48} className="mx-auto text-primary-200/15 mb-4" />
          <h3 className="text-lg font-semibold text-primary-200/50 mb-2">No analyses yet</h3>
          <p className="text-sm text-primary-200/30 mb-6">
            Run your first stock risk assessment to see results here
          </p>
          <button onClick={() => navigate('/dashboard')} className="btn-primary">
            <Search size={16} className="mr-2" />
            Analyze a Stock
          </button>
        </Card>
      )}
    </div>
  );
}
