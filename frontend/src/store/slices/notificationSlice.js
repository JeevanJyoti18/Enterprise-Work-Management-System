import { createSlice } from '@reduxjs/toolkit';

const notificationSlice = createSlice({
  name: 'notifications',
  initialState: {
    items: [],
  },
  reducers: {
    addNotification: (state, action) => {
      const { message, type = 'info' } = action.payload;
      const newNotification = {
        id: Date.now(),
        message,
        type,
        timestamp: new Date(),
      };
      state.items.unshift(newNotification);
      // Keep only last 10 notifications
      if (state.items.length > 10) {
        state.items.pop();
      }
    },
    removeNotification: (state, action) => {
      state.items = state.items.filter(n => n.id !== action.payload);
    },
    clearAllNotifications: (state) => {
      state.items = [];
    },
  },
});

export const { addNotification, removeNotification, clearAllNotifications } = notificationSlice.actions;
export default notificationSlice.reducer;
