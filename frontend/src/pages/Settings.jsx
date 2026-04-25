import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Mail, User, Lock, Eye, EyeOff, Save, Send } from 'lucide-react';
import { addNotification } from '../store/slices/notificationSlice';
import { setCredentials } from '../store/slices/authSlice';
import { store } from '../store/store';
import api from '../utils/api';

const Settings = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [showPassword, setShowPassword] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [isRequestingAdmin, setIsRequestingAdmin] = useState(false);
  const [adminRequest, setAdminRequest] = useState({
    reason: '',
  });
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    if (formData.newPassword || formData.currentPassword) {
      if (!formData.currentPassword) {
        newErrors.currentPassword = 'Current password is required to change password';
      }
      if (!formData.newPassword) {
        newErrors.newPassword = 'New password is required';
      } else if (formData.newPassword.length < 6) {
        newErrors.newPassword = 'Password must be at least 6 characters';
      }
      if (formData.newPassword !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
    }

    return newErrors;
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const newErrors = validateForm();

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSaving(true);
    try {
      // Update profile
      const profileResponse = await api.put('/users/profile', {
        name: formData.name,
        email: formData.email,
      });

      // Update credentials in Redux
      const updatedUser = {
        ...user,
        ...profileResponse.data,
      };
      dispatch(setCredentials({
        user: updatedUser,
        token: store.getState().auth.token
      }));

      // Change password if provided
      if (formData.newPassword) {
        await api.put('/users/change-password', {
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
        });
      }

      dispatch(addNotification({
        message: 'Profile updated successfully',
        type: 'success'
      }));

      // Reset password fields
      setFormData(prev => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      }));
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to update profile';
      dispatch(addNotification({
        message: errorMessage,
        type: 'error'
      }));
      
      if (error.response?.data?.message) {
        if (error.response.data.message.includes('password')) {
          setErrors(prev => ({
            ...prev,
            currentPassword: error.response.data.message
          }));
        } else if (error.response.data.message.includes('email')) {
          setErrors(prev => ({
            ...prev,
            email: error.response.data.message
          }));
        }
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-white/90">Settings</h1>
        <p className="text-white/50 text-sm mt-2">Manage your account settings and preferences</p>
      </div>

      {/* Account Information Card */}
      <div className="rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 overflow-hidden">
        <div className="p-6 border-b border-white/5 bg-white/5">
          <h2 className="text-xl font-semibold text-white flex items-center gap-2">
            <User className="w-5 h-5 text-emerald-400" />
            Account Information
          </h2>
        </div>

        <form onSubmit={handleSaveProfile} className="p-6 space-y-6">
          {/* Name Field */}
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">Full Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className={`w-full px-4 py-2.5 rounded-xl bg-white/5 border ${
                errors.name ? 'border-rose-500/50' : 'border-white/10'
              } text-white placeholder-white/40 focus:outline-none focus:bg-white/10 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all`}
              placeholder="Your full name"
            />
            {errors.name && <p className="text-rose-400 text-xs mt-1">{errors.name}</p>}
          </div>

          {/* Email Field */}
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 w-4 h-4 text-white/40" />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border ${
                  errors.email ? 'border-rose-500/50' : 'border-white/10'
                } text-white placeholder-white/40 focus:outline-none focus:bg-white/10 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all`}
                placeholder="your.email@example.com"
              />
            </div>
            {errors.email && <p className="text-rose-400 text-xs mt-1">{errors.email}</p>}
          </div>

          {/* Role Badge */}
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">Role</label>
            <div className="px-4 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-medium inline-block">
              {user?.role || 'Employee'}
            </div>
            <p className="text-white/40 text-xs mt-2">
              <a href="mailto:admin@workzen.com?subject=Role%20Change%20Request" className="text-emerald-400 hover:text-emerald-300 underline transition-colors">
                Contact administrator
              </a>{' '}
              to change your role
            </p>
          </div>

          <div className="pt-4 border-t border-white/5" />

          {/* Password Section */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
              <Lock className="w-4 h-4 text-emerald-400" />
              Change Password
            </h3>

            {/* Current Password */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-white/80 mb-2">Current Password</label>
              <input
                type={showPassword ? 'text' : 'password'}
                name="currentPassword"
                value={formData.currentPassword}
                onChange={handleInputChange}
                className={`w-full px-4 py-2.5 rounded-xl bg-white/5 border ${
                  errors.currentPassword ? 'border-rose-500/50' : 'border-white/10'
                } text-white placeholder-white/40 focus:outline-none focus:bg-white/10 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all`}
                placeholder="Enter current password"
              />
              {errors.currentPassword && <p className="text-rose-400 text-xs mt-1">{errors.currentPassword}</p>}
            </div>

            {/* New Password */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-white/80 mb-2">New Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="newPassword"
                  value={formData.newPassword}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-2.5 rounded-xl bg-white/5 border ${
                    errors.newPassword ? 'border-rose-500/50' : 'border-white/10'
                  } text-white placeholder-white/40 focus:outline-none focus:bg-white/10 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all pr-10`}
                  placeholder="Enter new password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-white/40 hover:text-white/60 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.newPassword && <p className="text-rose-400 text-xs mt-1">{errors.newPassword}</p>}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">Confirm Password</label>
              <input
                type={showPassword ? 'text' : 'password'}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                className={`w-full px-4 py-2.5 rounded-xl bg-white/5 border ${
                  errors.confirmPassword ? 'border-rose-500/50' : 'border-white/10'
                } text-white placeholder-white/40 focus:outline-none focus:bg-white/10 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all`}
                placeholder="Confirm new password"
              />
              {errors.confirmPassword && <p className="text-rose-400 text-xs mt-1">{errors.confirmPassword}</p>}
            </div>
          </div>

          {/* Save Button */}
          <div className="pt-4 border-t border-white/5 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setFormData({
                name: user?.name || '',
                email: user?.email || '',
                currentPassword: '',
                newPassword: '',
                confirmPassword: '',
              })}
              className="px-6 py-2.5 rounded-xl bg-white/10 text-white/80 hover:bg-white/15 transition-all font-medium"
            >
              Reset
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 rounded-xl bg-emerald-500 text-black hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>

      {/* Role Explanation Card */}
      <div className="rounded-2xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 backdrop-blur-md border border-indigo-500/20 overflow-hidden">
        <div className="p-6">
          <h2 className="text-xl font-semibold text-white mb-4">User Roles & Permissions</h2>
          <div className="grid gap-4">
            
            {/* Employee Role */}
            <div className="p-4 rounded-lg bg-white/5 border border-white/10">
              <h3 className="font-semibold text-emerald-400 mb-2">👤 Employee</h3>
              <ul className="space-y-1 text-sm text-white/70">
                <li>✓ View and manage their own tasks</li>
                <li>✓ View assigned projects</li>
                <li>✓ Update profile and preferences</li>
                <li>✓ Comment on tasks</li>
                <li>✗ Cannot manage users</li>
                <li>✗ Cannot create projects</li>
              </ul>
            </div>

            {/* Manager Role */}
            <div className="p-4 rounded-lg bg-white/5 border border-white/10">
              <h3 className="font-semibold text-blue-400 mb-2">📋 Manager</h3>
              <ul className="space-y-1 text-sm text-white/70">
                <li>✓ All Employee permissions</li>
                <li>✓ Create and manage projects</li>
                <li>✓ Assign tasks to team members</li>
                <li>✓ Track team progress</li>
                <li>✓ Generate team reports</li>
                <li>✗ Cannot manage user roles</li>
              </ul>
            </div>

            {/* Admin Role */}
            <div className="p-4 rounded-lg bg-white/5 border border-white/10">
              <h3 className="font-semibold text-rose-400 mb-2">🔐 Admin</h3>
              <ul className="space-y-1 text-sm text-white/70">
                <li>✓ All Manager permissions</li>
                <li>✓ Manage all users (create, edit, delete)</li>
                <li>✓ Assign and change user roles</li>
                <li>✓ View system-wide analytics</li>
                <li>✓ Configure system settings</li>
                <li>✓ Manage permissions and access control</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* How to Become Admin Card */}
      <div className="rounded-2xl bg-gradient-to-br from-amber-500/10 to-orange-500/10 backdrop-blur-md border border-amber-500/20 overflow-hidden">
        <div className="p-6">
          <h2 className="text-xl font-semibold text-white mb-4">How to Become an Admin?</h2>
          <div className="space-y-3 text-white/80 text-sm leading-relaxed">
            <p className="flex gap-3">
              <span className="text-amber-400 font-bold">1.</span>
              <span><strong>Contact System Administrator:</strong> Only existing Admins can promote users to Admin role. Reach out to your organization's system administrator.</span>
            </p>
            <p className="flex gap-3">
              <span className="text-amber-400 font-bold">2.</span>
              <span><strong>Request Role Change:</strong> Submit a formal request through your manager explaining why you need Admin access.</span>
            </p>
            <p className="flex gap-3">
              <span className="text-amber-400 font-bold">3.</span>
              <span><strong>Admin Assignment:</strong> The Admin will visit the Users page, select your profile, and change your role to "Admin".</span>
            </p>
            <p className="flex gap-3">
              <span className="text-amber-400 font-bold">4.</span>
              <span><strong>Confirmation:</strong> Once promoted, you'll have full access to the Users management page and system settings.</span>
            </p>
          </div>
          
          <div className="mt-4 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <p className="text-xs text-amber-200">
              <strong>Note:</strong> The first user created in the system should be set as Admin. If you're setting up a new system, contact your database administrator to set your role to 'Admin' in the User model.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
