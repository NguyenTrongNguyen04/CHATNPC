import { motion } from 'framer-motion';
import { Sparkles, User } from 'lucide-react';

const roleConfig = {
  assistant: {
    icon: <Sparkles size={18} />,
    label: 'Tinh linh ✨',
    className: 'bubble assistant'
  },
  user: {
    icon: <User size={18} />,
    label: 'Bạn',
    className: 'bubble user'
  }
};

export function MessageBubble({ message, index }) {
  const config = roleConfig[message.role] ?? roleConfig.assistant;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.02 }}
      className={config.className}
    >
      <div className="bubble__avatar">{config.icon}</div>
      <div>
        <div className="bubble__label">{config.label}</div>
        <p className="bubble__text">{message.content}</p>
      </div>
    </motion.div>
  );
}

