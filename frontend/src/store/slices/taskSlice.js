import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';

export const fetchTasks = createAsyncThunk('tasks/fetchByProject', async (projectId, { rejectWithValue }) => {
  try {
    const response = await api.get(`/tasks/project/${projectId}`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response.data);
  }
});

export const createTask = createAsyncThunk('tasks/createTask', async (taskData, { rejectWithValue }) => {
  try {
    const response = await api.post('/tasks', taskData);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to create task');
  }
});

export const updateTaskStatus = createAsyncThunk('tasks/updateStatus', async ({ taskId, newStatus, newOrder }, { rejectWithValue }) => {
  try {
    // Backend route: PUT /api/tasks/:id/status
    // Map frontend keys to backend-expected keys (status/order)
    const response = await api.put(`/tasks/${taskId}/status`, { status: newStatus, order: newOrder });
    return response.data;
  } catch (error) {
    return rejectWithValue({ taskId, error: error.response?.data?.message || 'Update failed' });
  }
});

const taskSlice = createSlice({
  name: 'tasks',
  initialState: {
    tasks: [],
    status: 'idle',
    error: null,
    previousState: null,
  },
  reducers: {
    optimisticMoveTask: (state, action) => {
      const { taskId, newStatus, newOrder } = action.payload;
      state.previousState = JSON.parse(JSON.stringify(state.tasks));
      
      const taskIndex = state.tasks.findIndex(t => t._id === taskId);
      if (taskIndex !== -1) {
        state.tasks[taskIndex].status = newStatus;
        state.tasks[taskIndex].order = newOrder;
      }
    },
    rollbackTasks: (state) => {
      if (state.previousState) {
        state.tasks = state.previousState;
        state.previousState = null;
      }
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.tasks = action.payload;
      })
      .addCase(createTask.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(createTask.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.tasks.push(action.payload);
      })
      .addCase(createTask.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(updateTaskStatus.rejected, (state, action) => {
        if (state.previousState) {
            state.tasks = state.previousState;
            state.previousState = null;
        }
        state.error = action.payload?.error || 'Failed to update task';
      })
      .addCase(updateTaskStatus.fulfilled, (state) => {
        state.previousState = null; 
      });
  },
});

export const { optimisticMoveTask, rollbackTasks } = taskSlice.actions;
export default taskSlice.reducer;
