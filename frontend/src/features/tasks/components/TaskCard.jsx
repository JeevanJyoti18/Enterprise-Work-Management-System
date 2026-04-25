import { Draggable } from '@hello-pangea/dnd';
import clsx from 'clsx';
import { Paperclip, MessageSquare, Clock } from 'lucide-react';

const priorityColors = {
  Low: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[0_0_8px_rgba(16,185,129,0.2)]',
  Medium: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20 shadow-[0_0_8px_rgba(99,102,241,0.2)]',
  High: 'bg-rose-500/10 text-rose-400 border-rose-500/20 shadow-[0_0_8px_rgba(244,63,94,0.2)]',
  Urgent: 'bg-red-500/20 text-red-400 border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.6)] animate-pulse',
};

const typeColors = {
  Bug: 'text-rose-400',
  Feature: 'text-violet-400',
  Improvement: 'text-emerald-400'
};

const TaskCard = ({ task, index }) => {
  return (
    <Draggable draggableId={task._id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={clsx(
            "p-4 mb-3 rounded-xl bg-white/5 backdrop-blur-md border transition-all duration-200 group cursor-grab active:cursor-grabbing",
            snapshot.isDragging 
              ? "shadow-[0_0_30px_rgba(0,0,0,0.8)] scale-105 border-white/30 z-50 bg-[#18181b]" 
              : "border-white/10 hover:border-white/30 hover:shadow-[0_0_20px_rgba(255,255,255,0.05)] hover:-translate-y-1"
          )}
        >
          <div className="flex justify-between items-start mb-2">
            <span className={clsx("text-[10px] font-semibold px-2 py-0.5 rounded uppercase tracking-wider border", priorityColors[task.priority])}>
              {task.priority}
            </span>
            <span className={clsx("text-xs font-medium", typeColors[task.type])}>{task.type}</span>
          </div>
          
          <h4 className="text-white/90 font-medium mb-3 text-sm leading-snug line-clamp-2">{task.title}</h4>
          
          <div className="flex items-center justify-between mt-auto">
            <div className="flex -space-x-2">
              <div className="w-6 h-6 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-[10px] text-emerald-400 font-bold">
                {task.assignee?.name?.charAt(0) || 'U'}
              </div>
            </div>
            
            <div className="flex items-center gap-3 text-white/40 text-xs">
              {task.attachments?.length > 0 && (
                <div className="flex items-center gap-1"><Paperclip className="w-3 h-3" /> {task.attachments.length}</div>
              )}
              {task.comments?.length > 0 && (
                <div className="flex items-center gap-1"><MessageSquare className="w-3 h-3" /> {task.comments.length}</div>
              )}
              {task.timeEstimate && (
                <div className="flex items-center gap-1"><Clock className="w-3 h-3" /> {task.timeEstimate}h</div>
              )}
            </div>
          </div>
        </div>
      )}
    </Draggable>
  );
};

export default TaskCard;
