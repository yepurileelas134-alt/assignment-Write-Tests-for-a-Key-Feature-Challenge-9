import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import LoginForm from '../LoginForm';
import * as api from '../../api/auth';

jest.mock('../../api/auth');

describe('LoginForm', () => {
  describe('happy path', () => {
    test('renders the email input, password input, and submit button', () => {
      // Protects against: Important form fields missing
      render(<MemoryRouter><LoginForm /></MemoryRouter>);
      
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
    });

    test('calls API with correct values on successful submission', async () => {
      // Protects against: Form submitting incorrect credentials
      api.loginUser.mockResolvedValue({ user: { name: 'Test' }, token: 'abc' });
      const user = userEvent.setup();

      render(<MemoryRouter><LoginForm /></MemoryRouter>);
      
      await user.type(screen.getByLabelText(/email/i), 'test@example.com');
      await user.type(screen.getByLabelText(/password/i), 'password123');
      await user.click(screen.getByRole('button', { name: /sign in/i }));

      await waitFor(() => {
        expect(api.loginUser).toHaveBeenCalledWith({
          email: 'test@example.com',
          password: 'password123',
        });
      });
    });
  });

  describe('failure path', () => {
    test('shows error message text when API rejects', async () => {
      // Protects against: Error messages not showing up when login fails
      api.loginUser.mockRejectedValue(new Error('Invalid credentials'));
      const user = userEvent.setup();

      render(<MemoryRouter><LoginForm /></MemoryRouter>);
      
      await user.type(screen.getByLabelText(/email/i), 'wrong@example.com');
      await user.type(screen.getByLabelText(/password/i), 'wrongpassword');
      await user.click(screen.getByRole('button', { name: /sign in/i }));

      await waitFor(() => {
        expect(screen.getByText(/invalid credentials/i)).toBeInTheDocument();
      });
    });

    test('shows loading state on submit button while API call is in progress', async () => {
      // Protects against: Multiple form submissions
      // We will mock the API to return a promise that doesn't resolve immediately
      let resolveApi;
      api.loginUser.mockReturnValue(new Promise((resolve) => {
        resolveApi = resolve;
      }));
      const user = userEvent.setup();

      render(<MemoryRouter><LoginForm /></MemoryRouter>);
      
      await user.type(screen.getByLabelText(/email/i), 'test@example.com');
      await user.type(screen.getByLabelText(/password/i), 'password123');
      
      const submitButton = screen.getByRole('button', { name: /sign in/i });
      await user.click(submitButton);

      expect(submitButton).toBeDisabled();
      
      // cleanup
      resolveApi({ user: { name: 'Test' }, token: 'abc' });
    });
  });

  describe('edge cases', () => {
    test('does NOT call the API function when form fields are empty', async () => {
      // Protects against: Calling API with empty credentials
      api.loginUser.mockClear();
      const user = userEvent.setup();

      render(<MemoryRouter><LoginForm /></MemoryRouter>);
      
      await user.click(screen.getByRole('button', { name: /sign in/i }));

      expect(api.loginUser).not.toHaveBeenCalled();
    });
  });
});
