import { CheckCircle2, MessageSquare, Plus, AlertCircle } from 'lucide-react';
import clsx from 'clsx';

const getRelativeTime = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.round((date - now) / 1000);

  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

  if (Math.abs(diffInSeconds) < 60) return 'Just now';
  
  const diffInMinutes = Math.round(diffInSeconds / 60);
  if (Math.abs(diffInMinutes) < 60) return rtf.format(diffInMinutes, 'minute');
  
  const diffInHours = Math.round(diffInMinutes / 60);
  if (Math.abs(diffInHours) < 24) return rtf.format(diffInHours, 'hour');
  
  const diffInDays = Math.round(diffInHours / 24);
  return rtf.format(diffInDays, 'day');
};

const iconMap = {
  COMPLETED_TASK: { icon: CheckCircle2, color: 'text-emerald-400', bgColor: 'bg-emerald-500/20 border-emerald-500/30' },
  COMMENTED: { icon: MessageSquare, color: 'text-violet-400', bgColor: 'bg-violet-500/20 border-violet-500/30' },
  CREATED_PROJECT: { icon: Plus, color: 'text-indigo-400', bgColor: 'bg-indigo-500/20 border-indigo-500/30' },
  SYSTEM_ALERT: { icon: AlertCircle, color: 'text-rose-400', bgColor: 'bg-rose-500/20 border-rose-500/30' },
};

const RecentActivity = ({ data = [], isLoading }) => {
  return (
    <div className="h-full rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 p-6 flex flex-col">
      <h3 className="text-lg font-semibold text-white/90 mb-6 tracking-tight">Recent Activity</h3>
      
      <div className="flex-1 relative">
        {/* Continuous timeline line */}
        <div className="absolute top-0 bottom-0 left-[19px] w-[2px] bg-gradient-to-b from-white/10 via-white/5 to-transparent" />
        
        <div className="space-y-6 relative">
          {isLoading ? (
            Array(4).fill(0).map((_, i) => (
              <div key={i} className="flex gap-4">
                <div className="w-10 h-10 rounded-full bg-white/5 animate-pulse border border-white/10 z-10 relative" />
                <div className="flex-1 space-y-2 pt-1 pb-2">
                  <div className="h-4 bg-white/5 animate-pulse rounded w-3/4" />
                  <div className="h-3 bg-white/5 animate-pulse rounded w-1/4" />
                </div>
              </div>
            ))
          ) : data.length === 0 ? (
            <p className="text-white/40 text-sm">No recent activity found.</p>
          ) : (
            data.map((activity) => {
              const { icon: Icon, color, bgColor } = iconMap[activity.action] || iconMap.SYSTEM_ALERT;
              return (
                <div key={activity._id} className="flex gap-4 group">
                  <div className="relative">
                    <div className={clsx(
                      "w-10 h-10 rounded-full flex items-center justify-center border z-10 relative transition-transform duration-300 group-hover:scale-110 shadow-[0_0_15px_rgba(0,0,0,0.5)]",
                      bgColor
                    )}>
                      <Icon className={clsx("w-4 h-4", color)} />
                    </div>
                  </div>
                  
                  <div className="flex-1 pt-1 pb-2">
                    <p className="text-sm text-white/80 leading-relaxed">
                      <span className="font-semibold text-white/90">{activity.user?.name || 'System'}</span>
                      {' '}
                      <span className="text-white/50">
                        {activity.action === 'COMPLETED_TASK' ? 'completed task in' :
                         activity.action === 'COMMENTED' ? 'commented in' :
                         activity.action === 'CREATED_PROJECT' ? 'created project' : 'reported alert in'}
                      </span>
                      {' '}
                      <span className="font-medium text-white/80">{activity.project?.name || 'Workspace'}</span>
                    </p>
                    <span className="text-xs text-white/40 mt-1 block font-medium tracking-wide">
                      {getRelativeTime(activity.createdAt)}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
      
      <button className="w-full mt-4 py-2 text-sm font-medium text-white/50 hover:text-white transition-colors border border-transparent hover:border-white/10 rounded-xl hover:bg-white/5">
        View All Activity
      </button>
    </div>
  );
};

export default RecentActivity;
