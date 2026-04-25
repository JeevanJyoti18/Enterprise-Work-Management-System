import { configureStore } from '@reduxjs/toolkit';
import authReducer, { setCredentials } from '../../store/slices/authSlice';
import projectReducer, { fetchProjects } from '../../store/slices/projectSlice';
import taskReducer, { optimisticMoveTask, updateTaskStatus } from '../../store/slices/taskSlice';
import api from '../../utils/api';
import MockAdapter from 'axios-mock-adapter';

const mock = new MockAdapter(api);

describe('User Flow Integration Test', () => {
  let store;

  beforeEach(() => {
    mock.reset();
    store = configureStore({
      reducer: {
        auth: authReducer,
        projects: projectReducer,
        tasks: taskReducer,
      },
    });
  });

  it('simulates login, fetching projects, and optimistically moving a task', async () => {
    const mockUser = { id: 'u1', name: 'Admin', role: 'Admin' };
    store.dispatch(setCredentials({ user: mockUser, token: 'fake-token' }));
    
    expect(store.getState().auth.isAuthenticated).toBe(true);
    expect(store.getState().auth.user.name).toBe('Admin');

    mock.onGet('/projects').reply(200, [{ _id: 'p1', name: 'Alpha Project' }]);
    await store.dispatch(fetchProjects());
    expect(store.getState().projects.projects).toHaveLength(1);

    store.dispatch({
        type: 'tasks/fetchByProject/fulfilled',
        payload: [{ _id: 't1', title: 'Setup UI', status: 'To Do', order: 0 }]
    });

    expect(store.getState().tasks.tasks[0].status).toBe('To Do');

    store.dispatch(optimisticMoveTask({ taskId: 't1', newStatus: 'In Progress', newOrder: 0 }));
    
    expect(store.getState().tasks.tasks[0].status).toBe('In Progress');
    expect(store.getState().tasks.previousState).toBeDefined();

    mock.onPatch('/tasks/t1').reply(200, { success: true });
    await store.dispatch(updateTaskStatus({ taskId: 't1', newStatus: 'In Progress', newOrder: 0 }));

    expect(store.getState().tasks.previousState).toBeNull();
  });
  
  it('rolls back task status if API fails', async () => {
      store.dispatch({
          type: 'tasks/fetchByProject/fulfilled',
          payload: [{ _id: 't1', title: 'Setup UI', status: 'To Do', order: 0 }]
      });
  
      store.dispatch(optimisticMoveTask({ taskId: 't1', newStatus: 'In Progress', newOrder: 0 }));
      expect(store.getState().tasks.tasks[0].status).toBe('In Progress');
  
      mock.onPatch('/tasks/t1').reply(500, { message: 'Server error' });
      await store.dispatch(updateTaskStatus({ taskId: 't1', newStatus: 'In Progress', newOrder: 0 }));
  
      expect(store.getState().tasks.tasks[0].status).toBe('To Do');
      expect(store.getState().tasks.error).toBe('Server error');
  });
});
