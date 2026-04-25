import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { Briefcase, LayoutList, CheckCircle2, Clock } from 'lucide-react';
import MetricCard from '../features/dashboard/components/MetricCard';
import ProjectStatusChart from '../features/dashboard/components/ProjectStatusChart';
import TaskDistributionChart from '../features/dashboard/components/TaskDistributionChart';
import RecentActivity from '../features/dashboard/components/RecentActivity';
import { fetchDashboardStats, fetchRecentActivity } from '../store/slices/dashboardSlice';
import { fetchProjects } from '../store/slices/projectSlice';
import ProjectModal from '../features/projects/ProjectModal';
import api from '../utils/api';
import { socket } from '../utils/socket';

const Dashboard = () => {
  const dispatch = useDispatch();
  const { stats, activity, status } = useSelector((state) => state.dashboard);
  const { projects, status: projectStatus } = useSelector((state) => state.projects);
  const { user } = useSelector((state) => state.auth);
  
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);

  const handleNewProject = () => {
    if (user.role === 'Employee') {
      toast.error("Only Admins and Managers can assign tasks.");
      return;
    }
    setIsProjectModalOpen(true);
  };

  const handleCreateProject = async (data) => {
    try {
      await api.post('/projects', data);
      toast.success("Project created successfully");
      dispatch(fetchProjects());
      dispatch(fetchDashboardStats());
      dispatch(fetchRecentActivity());
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create project");
    }
  };

  // 1. Initial Data Fetch
  useEffect(() => {
    dispatch(fetchDashboardStats());
    dispatch(fetchRecentActivity());
    dispatch(fetchProjects());
  }, [dispatch]);

  // 2. REAL-TIME SOCKET LISTENER
  useEffect(() => {
    // Define the specific handler function
    const handleDashboardUpdate = () => {
      console.log('Real-time Dashboard update triggered via Socket!');
      dispatch(fetchDashboardStats());
      dispatch(fetchProjects());
      dispatch(fetchRecentActivity()); // Added this so the activity feed updates live too!
    };

    // Attach the listener
    socket.on('dashboard_update', handleDashboardUpdate);

    // Cleanup: Remove this specific listener when leaving the dashboard
    return () => {
      socket.off('dashboard_update', handleDashboardUpdate);
    };
  }, [dispatch]);

  const isLoading = status === 'loading' || status === 'idle';
  const projectsLoading = projectStatus === 'loading' || projectStatus === 'idle';

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white/90">Dashboard Overview</h1>
          <p className="text-white/50 mt-1">Welcome back. Here's what's happening across your projects today.</p>
        </div>
        {user?.role !== 'Employee' && (
          <button 
            onClick={handleNewProject}
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-black font-semibold rounded-xl shadow-[0_0_15px_rgba(16,185,129,0.4)] transition-all"
          >
            New Project
          </button>
        )}
      </div>

      {/* Bento Box Grid for KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {isLoading ? (
          Array(4).fill(0).map((_, i) => (
            <div key={i} className="h-32 rounded-2xl bg-white/5 animate-pulse border border-white/10" />
          ))
        ) : (
          <>
            <MetricCard title="Total Projects" value={stats.totalProjects} trend="active" icon={Briefcase} color="indigo" />
            <MetricCard title="Active Tasks" value={stats.activeTasks} trend="ongoing" icon={LayoutList} color="violet" />
            <MetricCard title="Completed" value={stats.completedTasks} trend="done" icon={CheckCircle2} color="emerald" />
            <MetricCard title="Pending Review" value={stats.pendingReview} trend="waiting" icon={Clock} color="rose" />
          </>
        )}
      </div>

      {/* Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {isLoading ? (
            <div className="h-96 rounded-2xl bg-white/5 animate-pulse border border-white/10" />
          ) : (
            <ProjectStatusChart data={stats.taskVelocity} />
          )}
        </div>
        <div className="lg:col-span-1">
          {isLoading ? (
            <div className="h-96 rounded-2xl bg-white/5 animate-pulse border border-white/10" />
          ) : (
            <TaskDistributionChart data={stats.taskDistribution} />
          )}
        </div>
      </div>

      {/* Activity Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 p-6 flex flex-col">
          <h3 className="text-lg font-semibold text-white/90 mb-6">Active Projects</h3>
          <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4 pr-2">
            {projectsLoading ? (
               Array(3).fill(0).map((_, i) => (
                 <div key={i} className="h-20 rounded-xl bg-white/5 animate-pulse border border-white/10" />
               ))
            ) : projects.length === 0 ? (
               <div className="h-full flex items-center justify-center text-white/40">
                 No active projects found.
               </div>
            ) : (
              projects.map(project => (
                <div key={project._id} className="bg-black/20 rounded-xl p-4 border border-white/5 hover:border-white/10 transition-colors">
                  <div className="flex justify-between items-center mb-3">
                    <h4 className="text-white/90 font-medium">{project.name}</h4>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-white/5 text-white/70">
                      {project.status}
                    </span>
                  </div>
                  
                  {/* Sleek Progress Bar */}
                  <div className="mt-2">
                    <div className="flex justify-between items-center text-xs mb-1.5">
                      <span className="text-white/50">Progress</span>
                      <span className="text-emerald-400 font-medium">{project.progress || 0}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-black/40 overflow-hidden relative">
                      <div 
                        className="absolute top-0 left-0 h-full rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)] transition-all duration-1000 ease-out"
                        style={{ width: `${project.progress || 0}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        <div className="lg:col-span-1">
          <RecentActivity data={activity} isLoading={isLoading} />
        </div>
      </div>

      <ProjectModal 
        isOpen={isProjectModalOpen}
        onClose={() => setIsProjectModalOpen(false)}
        onSubmit={handleCreateProject}
      />
    </div>
  );
};

export default Dashboard;