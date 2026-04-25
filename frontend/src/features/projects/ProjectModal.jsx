import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import Modal from '../../components/common/Modal';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchContextualUsers } from '../../store/slices/userSlice';
import clsx from 'clsx';

const schema = yup.object({
  name: yup.string().required('Project name is required'),
  description: yup.string(),
  dueDate: yup.date().nullable().optional(),
  members: yup.array().of(yup.string()).optional(),
}).required();

const ProjectModal = ({ isOpen, onClose, onSubmit, initialData }) => {
  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm({
    resolver: yupResolver(schema),
    defaultValues: initialData || {}
  });

  const dispatch = useDispatch();
  const { list: users, status } = useSelector((state) => state.users);
  const { user: currentUser } = useSelector((state) => state.auth);
  const [assignToAll, setAssignToAll] = useState(false);

  const filteredUsers = users.filter(u => {
    if (currentUser?.role === 'Admin') return u.role === 'Manager';
    if (currentUser?.role === 'Manager') return u.role === 'Employee' || u._id === currentUser._id;
    return false;
  });

  useEffect(() => {
    if (isOpen) {
      reset(initialData || { name: '', description: '', members: [] });
      setAssignToAll(false);
      if (status === 'idle' || users.length === 0) {
        dispatch(fetchContextualUsers());
      }
    }
  }, [isOpen, initialData, reset, dispatch, status, users.length]);

  const handleAssignToAllChange = (e) => {
    const isChecked = e.target.checked;
    setAssignToAll(isChecked);
    if (isChecked) {
      setValue('members', filteredUsers.map(u => u._id));
    } else {
      setValue('members', []);
    }
  };

  const submitHandler = (data) => {
    onSubmit(data);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialData ? "Edit Project" : "Create New Project"}>
      <form onSubmit={handleSubmit(submitHandler)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-white/70 mb-1">Project Name</label>
          <input 
            {...register('name')} 
            className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-white/90 focus:outline-none focus:border-emerald-500/50 transition-colors"
            placeholder="e.g. WorkZen Migration"
          />
          {errors.name && <p className="text-rose-400 text-xs mt-1">{errors.name.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-white/70 mb-1">Description</label>
          <textarea 
            {...register('description')} 
            rows="3"
            className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-white/90 focus:outline-none focus:border-emerald-500/50 transition-colors resize-none"
            placeholder="Add project details..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-white/70 mb-1">Due Date</label>
          <input 
            type="date"
            {...register('dueDate')} 
            className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-white/90 focus:outline-none focus:border-emerald-500/50 transition-colors cursor-pointer"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-white/70">Team Members</label>
            <label className="flex items-center gap-2 cursor-pointer group">
              <div className="relative flex items-center">
                <input 
                  type="checkbox" 
                  checked={assignToAll}
                  onChange={handleAssignToAllChange}
                  className="peer sr-only"
                />
                <div className="w-9 h-5 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500 peer-checked:shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
              </div>
              <span className="text-xs font-medium text-white/50 group-hover:text-emerald-400 transition-colors">Assign to Entire Team</span>
            </label>
          </div>
          <select 
            multiple
            {...register('members')}
            disabled={assignToAll || filteredUsers.length === 0}
            className={clsx(
              "w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-white/90 focus:outline-none focus:border-emerald-500/50 transition-colors h-24 custom-scrollbar",
              (assignToAll || filteredUsers.length === 0) && "opacity-50 cursor-not-allowed"
            )}
          >
            {filteredUsers && filteredUsers.length > 0 ? (
              filteredUsers.map(user => (
                <option key={user._id} value={user._id} className="bg-[#18181b] py-1">
                  {user.name} ({user.role})
                </option>
              ))
            ) : (
              <option disabled className="bg-[#18181b] text-white/50">
                No team members available - loading...
              </option>
            )}
          </select>
          {filteredUsers && filteredUsers.length === 0 && status !== 'loading' && (
            <p className="text-amber-400 text-xs mt-1">⚠️ No team members available. Check team configuration.</p>
          )}
          <p className="text-[10px] text-white/30 mt-1">Hold CTRL/CMD to select multiple</p>
        </div>

        <div className="pt-4 flex justify-end gap-3 border-t border-white/5 mt-6">
          <button type="button" onClick={onClose} className="px-5 py-2 rounded-xl text-sm font-medium text-white/70 hover:bg-white/5 transition-colors">
            Cancel
          </button>
          <button type="submit" className="px-5 py-2 rounded-xl text-sm font-medium bg-emerald-500 text-black hover:bg-emerald-400 transition-colors shadow-[0_0_15px_rgba(16,185,129,0.4)]">
            Create Project
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ProjectModal;
