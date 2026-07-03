import { motion } from 'framer-motion';
import { cn } from '../../utils/helpers';

export default function StatCard({ title, value, subtitle, icon: Icon, trend, trendValue, color = 'blue', className }) {
  const iconBg = {
    blue: 'bg-[#007aff]/10 text-[#007aff]',
    green: 'bg-[#34c759]/10 text-[#34c759]',
    orange: 'bg-[#ff9f0a]/10 text-[#ff9f0a]',
    red: 'bg-[#ff3b30]/10 text-[#ff3b30]',
    purple: 'bg-[#5856d6]/10 text-[#5856d6]',
    primary: 'bg-[#007aff]/10 text-[#007aff]',
    success: 'bg-[#34c759]/10 text-[#34c759]',
    warning: 'bg-[#ff9f0a]/10 text-[#ff9f0a]',
    danger: 'bg-[#ff3b30]/10 text-[#ff3b30]',
    info: 'bg-[#5ac8fa]/10 text-[#5ac8fa]',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn('bg-white rounded-2xl border border-black/5 shadow-[0_4px_12px_rgba(0,0,0,0.03),0_1px_3px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06),0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-300 p-5', className)}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-[12px] font-medium text-slate-500 uppercase tracking-wide">{title}</p>
          <p className="text-[28px] font-bold text-slate-900 mt-1.5 tracking-tight leading-none">{value}</p>
          {subtitle && <p className="text-[12px] text-slate-400 mt-2">{subtitle}</p>}
          {trendValue && (
            <div className={cn('flex items-center gap-1 mt-2.5 text-[12px] font-medium',
              trend === 'up' ? 'text-[#34c759]' : 'text-[#ff3b30]'
            )}>
              <span>{trend === 'up' ? '↑' : '↓'} {trendValue}</span>
            </div>
          )}
        </div>
        {Icon && (
          <div className={cn('w-10 h-10 rounded-[12px] flex items-center justify-center flex-shrink-0', iconBg[color])}>
            <Icon size={19} strokeWidth={1.8} />
          </div>
        )}
      </div>
    </motion.div>
  );
}
