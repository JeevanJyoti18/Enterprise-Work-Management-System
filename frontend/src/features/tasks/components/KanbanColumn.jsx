import { Droppable } from '@hello-pangea/dnd';
import TaskCard from './TaskCard';
import clsx from 'clsx';
import { Plus } from 'lucide-react';

const KanbanColumn = ({ columnId, title, tasks, onAddTask, userRole }) => {
  return (
    <div className="flex flex-col h-full flex-shrink-0 w-full max-w-[350px] bg-black/20 rounded-2xl border border-white/5 overflow-hidden">
      <div className="p-4 border-b border-white/5 bg-white/5 backdrop-blur-md flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <h3 className="text-white/90 font-semibold">{title}</h3>
          <span className="text-xs bg-white/10 text-white/60 px-2 py-0.5 rounded-full">{tasks.length}</span>
        </div>
        {userRole !== 'Employee' && (
          <button 
            onClick={() => onAddTask(columnId)}
            className="p-1.5 hover:bg-white/10 rounded-lg text-white/50 hover:text-white transition-colors focus:outline-none focus:ring-1 focus:ring-white/20"
          >
            <Plus className="w-4 h-4" />
          </button>
        )}
      </div>

      <Droppable droppableId={columnId}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={clsx(
              "flex-1 p-3 overflow-y-auto custom-scrollbar transition-colors duration-200",
              snapshot.isDraggingOver ? "bg-white/5" : ""
            )}
          >
            {tasks.map((task, index) => (
              <TaskCard key={task._id} task={task} index={index} />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
};

export default KanbanColumn;
