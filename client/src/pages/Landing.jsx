import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  BarChart3, Brain, Shield, TrendingUp, ArrowRight,
  Zap, Database, Eye, ChevronRight,
} from 'lucide-react';

export default function Landing() {
  const features = [
    {
      icon: Brain,
      title: 'AI-Powered Analysis',
      desc: 'Machine learning models evaluate 15+ financial ratios to generate an intelligent risk score.',
      color: 'from-accent-blue to-blue-600',
      glow: 'shadow-accent-blue/20',
    },
    {
      icon: Shield,
      title: 'Risk Assessment',
      desc: 'Get a 0-100 risk score with detailed breakdown of contributing factors and recommendations.',
      color: 'from-accent-green to-emerald-600',
      glow: 'shadow-accent-green/20',
    },
    {
      icon: TrendingUp,
      title: 'Real Financial Data',
      desc: 'Access live financial statements, ratios, and market data from trusted sources.',
      color: 'from-accent-purple to-purple-600',
      glow: 'shadow-accent-purple/20',
    },
    {
      icon: Eye,
      title: 'Visual Analytics',
      desc: 'Interactive charts and radar plots help you visualize company health at a glance.',
      color: 'from-accent-gold to-amber-600',
      glow: 'shadow-accent-gold/20',
    },
  ];

  const tickerItems = [
    { sym: 'AAPL', price: '$182.52', change: '+1.24%', up: true },
    { sym: 'MSFT', price: '$378.91', change: '+0.87%', up: true },
    { sym: 'GOOGL', price: '$141.80', change: '-0.32%', up: false },
    { sym: 'AMZN', price: '$178.25', change: '+2.15%', up: true },
    { sym: 'TSLA', price: '$248.42', change: '-1.53%', up: false },
    { sym: 'NVDA', price: '$875.28', change: '+3.41%', up: true },
    { sym: 'META', price: '$505.35', change: '+0.95%', up: true },
    { sym: 'JPM', price: '$196.42', change: '+0.43%', up: true },
  ];

  return (
    <div className="min-h-screen">
      {/* Animated Background */}
      <div className="animated-bg" />
      <div className="grid-bg fixed inset-0 z-0" />

      {/* Ticker Strip */}
      <div className="relative z-10 border-b border-white/[0.04] bg-navy-950/60 backdrop-blur-sm">
        <div className="ticker-wrap py-2.5">
          <div className="ticker-content">
            {[...tickerItems, ...tickerItems].map((item, i) => (
              <div key={i} className="inline-flex items-center gap-3 px-6">
                <span className="font-mono text-xs font-bold text-primary-50">{item.sym}</span>
                <span className="font-mono text-xs text-primary-200/50">{item.price}</span>
                <span className={`font-mono text-xs font-semibold ${item.up ? 'text-accent-green' : 'text-accent-red'}`}>
                  {item.change}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Hero */}
      <section className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-24 pb-32">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent-blue/10 border border-accent-blue/20 text-accent-blue text-sm font-medium mb-8"
          >
            <Zap size={14} />
            AI + ML Powered Risk Intelligence
          </motion.div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-tight mb-6">
            Assess Stock Risk
            <br />
            <span className="gradient-text">With AI Precision</span>
          </h1>

          <p className="text-lg text-primary-200/50 max-w-2xl mx-auto mb-10 leading-relaxed">
            StockRiskAI uses machine learning to analyze fundamental financial data
            and generate intelligent risk assessments for any publicly traded company.
          </p>

          <div className="flex items-center justify-center gap-4">
            <Link to="/register" className="btn-primary text-base px-8 py-4 flex items-center gap-2">
              Get Started Free
              <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="btn-ghost text-base px-8 py-4">
              Sign In
            </Link>
          </div>

          {/* Stats */}
          <div className="flex items-center justify-center gap-8 mt-16">
            {[
              { val: '15+', label: 'Financial Ratios' },
              { val: 'Real-time', label: 'Market Data' },
              { val: 'AI/ML', label: 'Risk Scoring' },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + i * 0.1 }}
                className="text-center px-6"
              >
                <div className="text-2xl font-bold font-mono text-accent-blue">{stat.val}</div>
                <div className="text-xs text-primary-200/30 uppercase tracking-wider mt-1">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pb-32">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-primary-50 mb-3">Powerful Analysis Tools</h2>
          <p className="text-primary-200/40">Everything you need for fundamental risk assessment</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card-hover p-8 group"
            >
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-5 shadow-lg ${f.glow} group-hover:scale-110 transition-transform`}>
                <f.icon size={24} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-primary-50 mb-2">{f.title}</h3>
              <p className="text-sm text-primary-200/50 leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 pb-32">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-primary-50 mb-3">How It Works</h2>
          <p className="text-primary-200/40">Three simple steps to assess stock risk</p>
        </div>

        <div className="space-y-6">
          {[
            { step: '01', title: 'Search Any Stock', desc: 'Enter a ticker symbol or company name to pull real financial data.' },
            { step: '02', title: 'AI Analyzes Fundamentals', desc: 'Our ML model evaluates profitability, liquidity, solvency, valuation, and growth metrics.' },
            { step: '03', title: 'Get Risk Assessment', desc: 'Receive a 0-100 risk score with detailed factor breakdown and actionable insights.' },
          ].map((item, i) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="glass-card p-6 flex items-center gap-6"
            >
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent-blue/20 to-transparent border border-accent-blue/20 flex items-center justify-center shrink-0">
                <span className="font-mono text-2xl font-bold text-accent-blue">{item.step}</span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-primary-50 mb-1">{item.title}</h3>
                <p className="text-sm text-primary-200/50">{item.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 pb-24">
        <div className="glass-card p-12 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-accent-blue/5 via-transparent to-accent-purple/5" />
          <div className="relative z-10">
            <h2 className="text-3xl font-bold text-primary-50 mb-4">
              Ready to Analyze?
            </h2>
            <p className="text-primary-200/50 mb-8 max-w-lg mx-auto">
              Start assessing stock risk with AI-powered fundamental analysis. Free to use.
            </p>
            <Link to="/register" className="btn-primary text-base px-8 py-4 inline-flex items-center gap-2">
              Create Free Account
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
