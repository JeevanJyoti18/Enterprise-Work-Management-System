import { useState, useEffect } from 'react';
import { Edit2, Ban, CheckCircle2, ShieldAlert, Loader2 } from 'lucide-react';
import clsx from 'clsx';
import Modal from '../components/common/Modal';
import api from '../utils/api';
import { toast } from 'react-toastify';
import { useSelector, useDispatch } from 'react-redux';
import { setCredentials } from '../store/slices/authSlice';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [newRole, setNewRole] = useState('');
  const [isManagerModalOpen, setIsManagerModalOpen] = useState(false);
  const [newManagerId, setNewManagerId] = useState('');
  
  const currentUser = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const { data } = await api.get('/users');
      setUsers(data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch users');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditRole = (user) => {
    setSelectedUser(user);
    setNewRole(user.role);
    setIsEditModalOpen(true);
  };

  const handleSaveRole = async () => {
    try {
      await api.put(`/users/${selectedUser._id}/role`, { role: newRole });
      setUsers(users.map(u => u._id === selectedUser._id ? { ...u, role: newRole } : u));
      toast.success('Role updated successfully');
      setIsEditModalOpen(false);
      
      // If user demotes themselves, update Redux so the router kicks them out
      if (currentUser._id === selectedUser._id && currentUser.role !== newRole) {
        const token = localStorage.getItem('token');
        dispatch(setCredentials({ user: { ...currentUser, role: newRole }, token }));
        if (newRole !== 'Admin') {
          toast.info('Your admin privileges have been revoked.');
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update role');
    }
  };

  const handleEditManager = (user) => {
    setSelectedUser(user);
    setNewManagerId(user.managerId || '');
    setIsManagerModalOpen(true);
  };

  const handleSaveManager = async () => {
    try {
      await api.put(`/users/${selectedUser._id}/manager`, { managerId: newManagerId || null });
      setUsers(users.map(u => u._id === selectedUser._id ? { ...u, managerId: newManagerId || null } : u));
      toast.success('Manager assigned successfully');
      setIsManagerModalOpen(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to assign manager');
    }
  };

  const toggleStatus = async (user) => {
    try {
      const newStatus = user.status === 'Active' ? 'Inactive' : 'Active';
      await api.put(`/users/${user._id}/status`, { status: newStatus });
      setUsers(users.map(u => u._id === user._id ? { ...u, status: newStatus } : u));
      toast.success(`User ${newStatus.toLowerCase()}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update status');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-8rem)]">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto h-[calc(100vh-8rem)] flex flex-col">
      <div className="mb-6 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white/90">User Management</h1>
          <p className="text-white/50 text-sm mt-1">Manage roles, access, and account status</p>
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col rounded-2xl bg-white/5 backdrop-blur-md border border-white/10">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 bg-black/40 backdrop-blur-md z-10">
              <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-white/50">
                <th className="px-6 py-4 font-medium">User</th>
                <th className="px-6 py-4 font-medium">Role</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Last Activity</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {users.map((user) => (
                <tr key={user._id} className="hover:bg-white/5 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold shrink-0">
                        {user.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white/90">{user.name}</p>
                        <p className="text-xs text-white/50">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={clsx(
                      "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border",
                      user.role === 'Admin' ? 'bg-violet-500/10 text-violet-400 border-violet-500/20' :
                      user.role === 'Manager' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' :
                      'bg-white/5 text-white/70 border-white/10'
                    )}>
                      {user.role === 'Admin' && <ShieldAlert className="w-3 h-3" />}
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className={clsx(
                        "w-2 h-2 rounded-full",
                        user.status === 'Active' ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" : "bg-white/20"
                      )} />
                      <span className="text-sm text-white/70">{user.status}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-white/50">
                    {user.lastActivity ? new Date(user.lastActivity).toLocaleDateString() : 'Never'}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleEditRole(user)}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border border-white/10 transition-colors"
                        title="Edit Role"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      {currentUser?.role === 'Admin' && user.role !== 'Admin' && (
                        <button 
                          onClick={() => handleEditManager(user)}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-emerald-400 hover:text-emerald-300 border border-white/10 transition-colors"
                          title="Assign Manager"
                        >
                          <ShieldAlert className="w-4 h-4" />
                        </button>
                      )}
                      <button 
                        onClick={() => toggleStatus(user)}
                        className={clsx(
                          "p-1.5 rounded-lg border transition-colors",
                          user.status === 'Active' 
                            ? "bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border-rose-500/20" 
                            : "bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border-emerald-500/20"
                        )}
                        title={user.status === 'Active' ? "Deactivate User" : "Activate User"}
                      >
                        {user.status === 'Active' ? <Ban className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit User Role">
        <div className="space-y-4">
          <p className="text-sm text-white/70 mb-4">
            Change role for <span className="text-white font-medium">{selectedUser?.name}</span>.
          </p>
          <div>
            <label className="block text-sm font-medium text-white/70 mb-1">Role</label>
            <select 
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-white/90 focus:outline-none focus:border-emerald-500/50 transition-colors appearance-none"
            >
              <option value="Employee" className="bg-[#18181b]">Employee</option>
              <option value="Manager" className="bg-[#18181b]">Manager</option>
              <option value="Admin" className="bg-[#18181b]">Admin</option>
            </select>
          </div>
          <div className="pt-4 flex justify-end gap-3 border-t border-white/5 mt-6">
            <button onClick={() => setIsEditModalOpen(false)} className="px-5 py-2 rounded-xl text-sm font-medium text-white/70 hover:bg-white/5 transition-colors">
              Cancel
            </button>
            <button onClick={handleSaveRole} className="px-5 py-2 rounded-xl text-sm font-medium bg-emerald-500 text-black hover:bg-emerald-400 transition-colors shadow-[0_0_15px_rgba(16,185,129,0.4)]">
              Save Changes
            </button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={isManagerModalOpen} onClose={() => setIsManagerModalOpen(false)} title="Assign Manager">
        <div className="space-y-4">
          <p className="text-sm text-white/70 mb-4">
            Assign a manager to <span className="text-white font-medium">{selectedUser?.name}</span>.
          </p>
          <div>
            <label className="block text-sm font-medium text-white/70 mb-1">Select Manager</label>
            <select 
              value={newManagerId}
              onChange={(e) => setNewManagerId(e.target.value)}
              className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-white/90 focus:outline-none focus:border-emerald-500/50 transition-colors appearance-none"
            >
              <option value="" className="bg-[#18181b]">None (Direct Report)</option>
              {users.filter(u => u.role === 'Manager').map(manager => (
                <option key={manager._id} value={manager._id} className="bg-[#18181b]">
                  {manager.name}
                </option>
              ))}
            </select>
          </div>
          <div className="pt-4 flex justify-end gap-3 border-t border-white/5 mt-6">
            <button onClick={() => setIsManagerModalOpen(false)} className="px-5 py-2 rounded-xl text-sm font-medium text-white/70 hover:bg-white/5 transition-colors">
              Cancel
            </button>
            <button onClick={handleSaveManager} className="px-5 py-2 rounded-xl text-sm font-medium bg-emerald-500 text-black hover:bg-emerald-400 transition-colors shadow-[0_0_15px_rgba(16,185,129,0.4)]">
              Assign Manager
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Users;
