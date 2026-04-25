import { useState, useEffect } from 'react';
import { DragDropContext } from '@hello-pangea/dnd';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { addNotification } from '../store/slices/notificationSlice';
import { fetchProjects } from '../store/slices/projectSlice';
import { fetchTasks, createTask, updateTaskStatus, optimisticMoveTask } from '../store/slices/taskSlice';
import { fetchDashboardStats } from '../store/slices/dashboardSlice';
import KanbanColumn from '../features/tasks/components/KanbanColumn';
import TaskModal from '../features/tasks/TaskModal';
import { socket } from '../utils/socket';

const initialColumns = ['To Do', 'In Progress', 'In Review', 'Done'];

const ProjectBoard = () => {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const { projects } = useSelector(state => state.projects);
  const { tasks } = useSelector(state => state.tasks);
  const [selectedProject, setSelectedProject] = useState(null);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [selectedColumn, setSelectedColumn] = useState('To Do');

  useEffect(() => {
    dispatch(fetchProjects());
  }, [dispatch]);

  useEffect(() => {
    if (selectedProject) {
      console.log('Fetching tasks for project:', selectedProject._id, selectedProject.name);
      dispatch(fetchTasks(selectedProject._id));
    }
  }, [selectedProject, dispatch]);

  useEffect(() => {
    const selectedProjectId = selectedProject?._id;
    if (!selectedProjectId) return;

    socket.emit('join_project', selectedProjectId);

    const shouldIgnoreBecauseSelf = (data) => {
      const actorId =
        data?.createdBy ||
        data?.updatedBy ||
        data?.task?.createdBy ||
        data?.task?.updatedBy;

      return actorId && user?._id && String(actorId) === String(user._id);
    };

    const handleTaskCreated = (data) => {
      if (shouldIgnoreBecauseSelf(data)) return;
      dispatch(fetchTasks(selectedProjectId));
      dispatch(fetchDashboardStats());
    };

    const handleTaskUpdated = (data) => {
      if (shouldIgnoreBecauseSelf(data)) return;
      dispatch(fetchTasks(selectedProjectId));
      dispatch(fetchDashboardStats());
    };

    socket.on('task_created', handleTaskCreated);
    socket.on('task_updated', handleTaskUpdated);

    return () => {
      socket.emit('leave_project', selectedProjectId);
      socket.off();
    };
  }, [selectedProject?._id, user?._id, dispatch]);

  useEffect(() => {
    if (projects.length === 0 || selectedProject) return;

    const lastViewedProjectId = localStorage.getItem('lastViewedProjectId');
    const lastViewedProject = lastViewedProjectId
      ? projects.find(p => String(p._id) === String(lastViewedProjectId))
      : null;

    const projectToSelect = lastViewedProject || projects[0];
    if (!projectToSelect) return;

    console.log('Auto-selecting project:', projectToSelect.name);
    setSelectedProject(projectToSelect);
    localStorage.setItem('lastViewedProjectId', projectToSelect._id);
  }, [projects, selectedProject]);

  useEffect(() => {
    console.log('Tasks updated:', tasks);
  }, [tasks]);

  const onDragEnd = (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const draggedTaskIndex = tasks.findIndex(t => t._id === draggableId);
    if (draggedTaskIndex === -1) return;

    const draggedTask = tasks[draggedTaskIndex];
    const taskTitle = draggedTask.title;

    const newStatus = destination.droppableId;
    const newOrder = destination.index;

    // Optimistic UI update (prevents snap-back)
    dispatch(optimisticMoveTask({ taskId: draggableId, newStatus, newOrder }));

    // Dispatch updateTaskStatus to backend
    dispatch(updateTaskStatus({ 
      taskId: draggableId, 
      newStatus,
      newOrder 
    })).then(() => {
      // After status updated, refresh dashboard stats
      dispatch(fetchDashboardStats()).then(() => {
        dispatch(addNotification({
          message: `Task "${taskTitle}" moved to ${newStatus}`,
          type: 'task'
        }));
      });
    }).catch(error => {
      console.error('Error updating task status:', error);
      toast.error('Failed to move task');
    });
  };

  const handleAddTask = (columnId) => {
    if (user.role === 'Employee') {
      toast.error("Only Admins and Managers can assign tasks.");
      return;
    }
    setSelectedColumn(columnId);
    setIsTaskModalOpen(true);
  };

  const handleSaveTask = async (data) => {
    try {
      if (!selectedProject?._id) {
        toast.error('No project selected. Please select a project first.');
        return;
      }

      const taskData = {
        title: data.title,
        description: data.description || '',
        type: data.type,
        priority: data.priority,
        assignee: data.assignee || null,
        timeEstimate: data.timeEstimate || 0,
        status: selectedColumn,
        project: selectedProject._id
      };

      console.log('Creating task with data:', taskData);

      // Dispatch createTask and wait for it to complete
      const result = await dispatch(createTask(taskData)).unwrap();
      console.log('Task created successfully:', result);

      // After task created, refresh tasks for this project
      console.log('Fetching tasks for project:', selectedProject._id);
      await dispatch(fetchTasks(selectedProject._id)).unwrap();

      // Refresh dashboard stats to update metrics
      await dispatch(fetchDashboardStats()).unwrap();

      // Dispatch notification
      dispatch(addNotification({
        message: `New task "${data.title}" created in ${selectedColumn}`,
        type: 'task'
      }));

      toast.success('Task created successfully!');
    } catch (error) {
      console.error('Error creating task:', error);
      toast.error(error?.message || 'Failed to create task');
    }
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col">
      <div className="mb-6 flex items-center justify-between shrink-0">
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight text-white/90">Project Board</h1>
          <p className="text-white/50 text-sm mt-1">Manage your tasks and progress</p>
        </div>
        
        {/* Project Selector Dropdown */}
        <div className="ml-6">
          <select 
            value={selectedProject?._id || ''}
            onChange={(e) => {
              const project = projects.find(p => p._id === e.target.value);
              if (project?._id) {
                localStorage.setItem('lastViewedProjectId', project._id);
              }
              setSelectedProject(project);
            }}
            className="bg-black/20 border border-white/10 hover:border-white/20 rounded-xl px-4 py-2.5 text-white/90 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all shadow-[0_0_20px_rgba(0,0,0,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.2)] appearance-none cursor-pointer font-medium text-sm backdrop-blur-md"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23ffffff' opacity='0.6' d='M6 9L1 4h10z'/%3E%3C/svg%3E")`,
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'right 12px center',
              paddingRight: '36px'
            }}
          >
            <option value="" disabled className="bg-[#18181b]">Select a project...</option>
            {projects.map(project => (
              <option key={project._id} value={project._id} className="bg-[#18181b]">
                {project.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {selectedProject ? (
        <div className="flex-1 overflow-x-auto overflow-y-hidden custom-scrollbar pb-4 pr-6">
          <DragDropContext onDragEnd={onDragEnd}>
            <div className="flex gap-6 h-full items-start min-w-fit">
              {initialColumns.map(col => {
                const columnTasks = tasks.filter(t => t.status === col).sort((a,b) => a.order - b.order);
                return (
                  <KanbanColumn 
                    key={col} 
                    columnId={col} 
                    title={col} 
                    tasks={columnTasks} 
                    onAddTask={handleAddTask}
                    userRole={user?.role}
                  />
                );
              })}
            </div>
          </DragDropContext>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-white/50 mb-4">No projects available</p>
            <p className="text-white/30 text-sm">Create or join a project to get started</p>
          </div>
        </div>
      )}

      <TaskModal 
        isOpen={isTaskModalOpen} 
        onClose={() => setIsTaskModalOpen(false)} 
        onSubmit={handleSaveTask}
        projectId={selectedProject?._id}
      />
    </div>
  );
};

export default ProjectBoard;
