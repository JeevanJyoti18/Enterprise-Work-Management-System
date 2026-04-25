import { screen } from '@testing-library/react';
import { renderWithProviders } from '../../utils/test-utils';
import ProtectedRoute from './ProtectedRoute';
import { Route, Routes } from 'react-router-dom';

describe('ProtectedRoute Component', () => {
  it('redirects to /login when not authenticated', () => {
    renderWithProviders(
      <Routes>
        <Route path="/login" element={<div>Login Page</div>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<div>Protected Content</div>} />
        </Route>
      </Routes>,
      { preloadedState: { auth: { isAuthenticated: false } } }
    );
    
    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  it('renders content when authenticated and role matches', () => {
    renderWithProviders(
      <Routes>
        <Route path="/unauthorized" element={<div>Unauthorized Page</div>} />
        <Route element={<ProtectedRoute allowedRoles={['Admin']} />}>
          <Route path="/" element={<div>Protected Content</div>} />
        </Route>
      </Routes>,
      { preloadedState: { auth: { isAuthenticated: true, user: { role: 'Admin' } } } }
    );
    
    expect(screen.getByText('Protected Content')).toBeInTheDocument();
  });
});
