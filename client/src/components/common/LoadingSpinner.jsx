import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ message = 'Analyzing…', fullScreen = false }) {
  const content = (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center justify-center gap-4"
    >
      <div className="relative">
        <div className="w-16 h-16 rounded-full border-2 border-accent-blue/20" />
        <Loader2
          size={64}
          className="absolute inset-0 text-accent-blue animate-spin"
          strokeWidth={2}
        />
      </div>
      <p className="text-sm text-primary-200/50 animate-pulse">{message}</p>
    </motion.div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        {content}
      </div>
    );
  }

  return <div className="flex items-center justify-center py-20">{content}</div>;
}
