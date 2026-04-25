import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';

export const fetchDashboardStats = createAsyncThunk('dashboard/fetchStats', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/dashboard/stats');
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch stats');
  }
});

export const fetchRecentActivity = createAsyncThunk('dashboard/fetchActivity', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/dashboard/activity');
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch activity');
  }
});

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: {
    stats: { activeTasks: 0, completedTasks: 0, pendingReview: 0, totalProjects: 0 },
    activity: [],
    status: 'idle', // idle | loading | succeeded | failed
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardStats.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.stats = action.payload;
      })
      .addCase(fetchDashboardStats.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(fetchRecentActivity.fulfilled, (state, action) => {
        state.activity = action.payload;
      });
  }
});

export default dashboardSlice.reducer;
