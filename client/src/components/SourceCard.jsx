import { motion } from 'framer-motion';
import { BookOpen } from 'lucide-react';

export function SourceCard({ chunk, index }) {
  return (
    <motion.div
      className="source-card"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 * index }}
    >
      <div className="source-card__icon">
        <BookOpen size={16} />
      </div>
      <div className="source-card__body">
        <p className="source-card__title">{chunk.source}</p>
        <p className="source-card__snippet">"{chunk.text.slice(0, 140)}..."</p>
      </div>
    </motion.div>
  );
}

