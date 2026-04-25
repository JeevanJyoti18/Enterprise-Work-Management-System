import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import Modal from '../../components/common/Modal';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchContextualUsers } from '../../store/slices/userSlice';


const schema = yup.object({
  title: yup.string().required('Title is required'),
  description: yup.string(),
  type: yup.string().oneOf(['Bug', 'Feature', 'Improvement']).required('Type is required'),
  priority: yup.string().oneOf(['Low', 'Medium', 'High', 'Urgent']).required('Priority is required'),
  assignee: yup.string().optional(),
  timeEstimate: yup.number().transform((value) => (isNaN(value) ? undefined : value)).min(0, 'Must be positive').optional(),
  file: yup.mixed().optional(),
}).required();

const TaskModal = ({ isOpen, onClose, onSubmit, initialData, projectId }) => {
  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: yupResolver(schema),
    defaultValues: initialData || { type: 'Feature', priority: 'Medium' }
  });

  const dispatch = useDispatch();
  const { list: users, status } = useSelector((state) => state.users);
  const { user: currentUser } = useSelector((state) => state.auth);

  const filteredUsers = users.filter(u => {
    if (currentUser?.role === 'Admin') return u.role === 'Manager';
    if (currentUser?.role === 'Manager') return u.role === 'Employee' || u._id === currentUser._id;
    return false;
  });

  useEffect(() => {
    if (isOpen) {
      reset(initialData || { type: 'Feature', priority: 'Medium', assignee: '' });
      
      if (status === 'idle' || users.length === 0) {
        dispatch(fetchContextualUsers());
      }
    }
  }, [isOpen, initialData, reset, dispatch, status, users.length]);

  const submitHandler = (data) => {
    const dataWithProject = {
      ...data,
      project: projectId
    };
    onSubmit(dataWithProject);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? "Edit Task" : "Create New Task"}>
      <form onSubmit={handleSubmit(submitHandler)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-white/70 mb-1">Title</label>
          <input 
            {...register('title')} 
            className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-white/90 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-colors"
            placeholder="What needs to be done?"
          />
          {errors.title && <p className="text-rose-400 text-xs mt-1">{errors.title.message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-white/70 mb-1">Type</label>
            <select 
              {...register('type')}
              className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-white/90 focus:outline-none focus:border-emerald-500/50 transition-colors appearance-none"
            >
              <option value="Feature" className="bg-[#18181b]">Feature</option>
              <option value="Bug" className="bg-[#18181b]">Bug</option>
              <option value="Improvement" className="bg-[#18181b]">Improvement</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-white/70 mb-1">Priority</label>
            <select 
              {...register('priority')}
              className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-white/90 focus:outline-none focus:border-emerald-500/50 transition-colors appearance-none"
            >
              <option value="Low" className="bg-[#18181b]">Low</option>
              <option value="Medium" className="bg-[#18181b]">Medium</option>
              <option value="High" className="bg-[#18181b]">High</option>
              <option value="Urgent" className="bg-[#18181b]">Urgent</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-white/70 mb-1">Description</label>
          <textarea 
            {...register('description')} 
            rows="3"
            className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-white/90 focus:outline-none focus:border-emerald-500/50 transition-colors resize-none"
            placeholder="Add more details..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-white/70 mb-1">Assignee</label>
          <select 
            {...register('assignee')}
            className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-white/90 focus:outline-none focus:border-emerald-500/50 transition-colors appearance-none"
          >
            <option value="" className="bg-[#18181b]">Unassigned</option>
            {filteredUsers && filteredUsers.length > 0 ? (
              filteredUsers.map(user => (
                <option key={user._id} value={user._id} className="bg-[#18181b]">
                  {user.name} ({user.role})
                </option>
              ))
            ) : (
              <option disabled className="bg-[#18181b] text-white/50">
                No users available - loading...
              </option>
            )}
          </select>
          {filteredUsers && filteredUsers.length === 0 && status !== 'loading' && (
            <p className="text-amber-400 text-xs mt-1">⚠️ No subordinates found. Check user configuration.</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-white/70 mb-1">Time Estimate (hrs)</label>
          <input 
            type="number"
            {...register('timeEstimate')} 
            className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-white/90 focus:outline-none focus:border-emerald-500/50 transition-colors"
            placeholder="e.g. 5"
          />
          {errors.timeEstimate && <p className="text-rose-400 text-xs mt-1">{errors.timeEstimate.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-white/70 mb-1">Attachments (Cloudinary)</label>
          <input 
            type="file"
            {...register('file')} 
            className="w-full text-sm text-white/70 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-white/10 file:text-white hover:file:bg-white/20 transition-all cursor-pointer"
          />
        </div>

        <div className="pt-4 flex justify-end gap-3 border-t border-white/5 mt-6">
          <button type="button" onClick={onClose} className="px-5 py-2 rounded-xl text-sm font-medium text-white/70 hover:bg-white/5 transition-colors">
            Cancel
          </button>
          <button type="submit" className="px-5 py-2 rounded-xl text-sm font-medium bg-emerald-500 text-black hover:bg-emerald-400 transition-colors shadow-[0_0_15px_rgba(16,185,129,0.4)]">
            Save Task
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default TaskModal;
