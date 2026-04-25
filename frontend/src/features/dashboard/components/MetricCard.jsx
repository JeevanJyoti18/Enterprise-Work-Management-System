import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

const colorStyles = {
  emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.15)]',
  violet: 'bg-violet-500/10 text-violet-400 border-violet-500/20 shadow-[0_0_15px_rgba(139,92,246,0.15)]',
  indigo: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20 shadow-[0_0_15px_rgba(99,102,241,0.15)]',
  rose: 'bg-rose-500/10 text-rose-400 border-rose-500/20 shadow-[0_0_15px_rgba(244,63,94,0.15)]',
};

const MetricCard = ({ title, value, trend, icon: Icon, color = 'emerald' }) => {
  const isPositive = trend.startsWith('+');

  return (
    <div className="relative overflow-hidden p-6 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 group hover:border-white/20 transition-all duration-300">
      <div className="absolute -right-6 -top-6 text-white/5 transform group-hover:scale-110 transition-transform duration-500">
        <Icon className="w-32 h-32" />
      </div>
      
      <div className="relative z-10 flex flex-col h-full justify-between">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-medium text-white/60">{title}</span>
          <div className={`p-2 rounded-xl border ${colorStyles[color]}`}>
            <Icon className="w-5 h-5" />
          </div>
        </div>
        
        <div>
          <h3 className="text-3xl font-bold text-white/90 tracking-tight">{value}</h3>
          <div className="flex items-center mt-2">
            <span className={`flex items-center text-xs font-semibold px-2 py-1 rounded-lg bg-black/20 backdrop-blur-md border border-white/5 ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
              {isPositive ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownRight className="w-3 h-3 mr-1" />}
              {trend}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MetricCard;
