import { cn } from '../../utils/helpers';
import { motion } from 'framer-motion';

export default function PageHeader({ title, description, children, className }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
      className={cn('flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8', className)}
    >
      <div>
        <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">{title}</h1>
        {description && <p className="text-[13px] text-slate-400 mt-0.5">{description}</p>}
      </div>
      {children && <div className="flex items-center gap-2.5 flex-shrink-0">{children}</div>}
    </motion.div>
  );
}
