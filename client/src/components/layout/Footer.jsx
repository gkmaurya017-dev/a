import { BarChart3, Github, Twitter } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.06] bg-navy-950/50 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-accent-blue to-blue-600 flex items-center justify-center">
              <BarChart3 size={16} className="text-white" />
            </div>
            <span className="text-sm font-semibold">
              Stock<span className="text-accent-blue">Risk</span>AI
            </span>
          </div>
          <p className="text-xs text-primary-200/30 text-center">
            © {new Date().getFullYear()} StockRiskAI. AI-powered fundamental analysis. Not financial advice.
          </p>
          <div className="flex items-center gap-4 text-primary-200/30">
            <span className="text-xs">Built with AI & ML</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
